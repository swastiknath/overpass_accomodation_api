"""Pluggable geocoding service supporting Nominatim (default), Photon, and Mapbox."""

from __future__ import annotations

import asyncio
import json
import logging
import time
from pathlib import Path
from typing import Any, List
import httpx
from pydantic import BaseModel, Field

from config import Settings, load_settings
from gis.harmonize import snap_to_h3

logger = logging.getLogger("api.geocoder")

# Geographic bounding box of India: (min_lon, min_lat, max_lon, max_lat)
INDIA_BOUNDS = (68.0, 6.0, 97.5, 37.5)


def is_coordinate_in_india(lat: float, lon: float) -> bool:
    """Return True if (lat, lon) falls within India territory bounding envelope."""
    return INDIA_BOUNDS[1] <= lat <= INDIA_BOUNDS[3] and INDIA_BOUNDS[0] <= lon <= INDIA_BOUNDS[2]


class GeocodeCandidate(BaseModel):
    display_name: str
    lat: float
    lon: float
    bbox: tuple[float, float, float, float]  # min_lon, min_lat, max_lon, max_lat
    type: str
    state: str | None = None
    district: str | None = None
    country: str = "India"
    is_in_india: bool = True
    h3_cell: str | None = None


class GeocoderBase:
    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        raise NotImplementedError


class NominatimGeocoder(GeocoderBase):
    """Nominatim provider with usage policy compliance: identifying User-Agent,

    1 req/sec rate limiting, in-memory caching, and countrycodes=in filter.
    """

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or load_settings()
        self.base_url = self.settings.nominatim_base_url
        self.user_agent = self.settings.nominatim_user_agent
        self._cache: dict[str, tuple[float, list[GeocodeCandidate]]] = {}
        self._lock = asyncio.Lock()
        self._last_request_time: float = 0.0
        self._nominatim_blocked_until: float = 0.0

    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        clean_q = query.strip()
        if not clean_q:
            return []

        # Check demo mode fixtures first
        if self.settings.demo_mode:
            fixture_candidates = self._load_fixture_candidates(clean_q)
            if fixture_candidates:
                return fixture_candidates[:limit]

        cache_key = clean_q.lower()
        now = time.time()
        if cache_key in self._cache:
            ts, res = self._cache[cache_key]
            if now - ts < 86400.0:  # 24h cache
                return res[:limit]

        # Respect 1 req/sec usage policy (skip if Nominatim recently returned 429/629 block)
        if now >= self._nominatim_blocked_until:
            async with self._lock:
                elapsed = time.time() - self._last_request_time
                if elapsed < 1.05:
                    await asyncio.sleep(1.05 - elapsed)
                self._last_request_time = time.time()

                try:
                    headers = {
                        "User-Agent": self.user_agent,
                        "Accept-Language": "en, en-US;q=0.9",
                    }
                    params: dict[str, Any] = {
                        "q": clean_q,
                        "format": "jsonv2",
                        "addressdetails": 1,
                        "namedetails": 1,
                        "accept-language": "en",
                        "limit": limit,
                    }
                    if self.settings.nominatim_country_codes:
                        params["countrycodes"] = self.settings.nominatim_country_codes

                    async with httpx.AsyncClient(timeout=4.0) as client:
                        resp = await client.get(f"{self.base_url}/search", params=params, headers=headers)
                        if resp.status_code == 200:
                            items = resp.json()
                            candidates = self._parse_nominatim_results(items)
                            if candidates:
                                self._cache[cache_key] = (now, candidates)
                                return candidates
                        elif resp.status_code in (429, 629) or resp.status_code >= 400:
                            self._nominatim_blocked_until = time.time() + 120.0
                            logger.warning(f"Nominatim returned HTTP {resp.status_code}. Falling back to alternative geocoders for 120s.")
                except Exception as e:
                    logger.warning(f"Nominatim geocode request failed: {e}. Falling back to alternative geocoders.")

        # Fallback 1: Photon OpenStreetMap geocoder
        try:
            photon = PhotonGeocoder(self.settings)
            p_res = await photon.geocode(clean_q, limit)
            if p_res:
                self._cache[cache_key] = (now, p_res)
                return p_res
        except Exception as pe:
            logger.debug(f"Photon fallback error: {pe}")

        # Fallback 2: ArcGIS World Geocoder (reliable for Indian towns like Coochbehar, Alipurduar, Hampi)
        try:
            arcgis = ArcGISGeocoder(self.settings)
            a_res = await arcgis.geocode(clean_q, limit)
            if a_res:
                self._cache[cache_key] = (now, a_res)
                return a_res
        except Exception as ae:
            logger.debug(f"ArcGIS fallback error: {ae}")

        # Fallback 3: Open-Meteo Geocoding API
        try:
            om = OpenMeteoGeocoder(self.settings)
            om_res = await om.geocode(clean_q, limit)
            if om_res:
                self._cache[cache_key] = (now, om_res)
                return om_res
        except Exception as ome:
            logger.debug(f"Open-Meteo fallback error: {ome}")

        # Fallback 4: Local fixtures if all networks fail
        fallback = self._load_fixture_candidates(clean_q)
        return fallback[:limit]

    def _parse_nominatim_results(self, items: list[dict[str, Any]]) -> list[GeocodeCandidate]:
        results: list[GeocodeCandidate] = []
        for it in items:
            try:
                lat = float(it["lat"])
                lon = float(it["lon"])
                raw_bbox = it.get("boundingbox", [])
                if len(raw_bbox) == 4:
                    # Nominatim returns [min_lat, max_lat, min_lon, max_lon]
                    min_lat, max_lat, min_lon, max_lon = (
                        float(raw_bbox[0]),
                        float(raw_bbox[1]),
                        float(raw_bbox[2]),
                        float(raw_bbox[3]),
                    )
                    bbox = (min_lon, min_lat, max_lon, max_lat)
                else:
                    bbox = (lon - 0.05, lat - 0.05, lon + 0.05, lat + 0.05)

                addr = it.get("address", {})
                state = addr.get("state") or addr.get("state_district")
                district = (
                    addr.get("state_district")
                    or addr.get("district")
                    or addr.get("county")
                    or addr.get("city")
                    or addr.get("town")
                )
                h3_res = snap_to_h3({"type": "Point", "coordinates": [lon, lat]}, resolution=7)
                h3_cell = h3_res[0] if h3_res else None

                country_code = addr.get("country_code", "").lower()
                in_india = is_coordinate_in_india(lat, lon) and (country_code == "in")

                candidate = GeocodeCandidate(
                    display_name=it.get("display_name", ""),
                    lat=lat,
                    lon=lon,
                    bbox=bbox,
                    type=it.get("type", "place"),
                    state=state,
                    district=district,
                    country=addr.get("country") or ("India" if in_india else "International"),
                    is_in_india=in_india,
                    h3_cell=h3_cell,
                )
                results.append(candidate)
            except Exception as ex:
                logger.debug(f"Failed parsing nominatim item: {ex}")
        return results

    def _load_fixture_candidates(self, query: str) -> list[GeocodeCandidate]:
        fixtures_path = Path("fixtures/geocode.json")
        if not fixtures_path.exists():
            fixtures_path = Path("../fixtures/geocode.json")
        if not fixtures_path.exists():
            return []

        try:
            with open(fixtures_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            q_lower = query.lower()
            matched_key = None
            for k in data.keys():
                if k in q_lower:
                    matched_key = k
                    break
            if not matched_key:
                return []
            return self._parse_nominatim_results(data[matched_key])
        except Exception as e:
            logger.warning(f"Could not load geocode fixture: {e}")
            return []


class PhotonGeocoder(GeocoderBase):
    """Photon (Komoot) geocoder provider — high speed OpenStreetMap geocoding with no rate limit blocks."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or load_settings()
        self.base_url = "https://photon.komoot.io/api"
        self._cache: dict[str, tuple[float, list[GeocodeCandidate]]] = {}

    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        clean_q = query.strip()
        if not clean_q:
            return []

        # Check demo mode fixtures first
        if self.settings.demo_mode:
            nom = NominatimGeocoder(self.settings)
            fixture_candidates = nom._load_fixture_candidates(clean_q)
            if fixture_candidates:
                return fixture_candidates[:limit]

        cache_key = clean_q.lower()
        now = time.time()
        if cache_key in self._cache:
            ts, res = self._cache[cache_key]
            if now - ts < 86400.0:
                return res[:limit]

        try:
            headers = {"User-Agent": "HotelsAPI-Client/2.0 (geocoding@indiatravelsafety.org)"}
            params = {"q": clean_q, "limit": limit}
            async with httpx.AsyncClient(timeout=httpx.Timeout(3.5)) as client:
                resp = await client.get(self.base_url, params=params, headers=headers)
                if resp.status_code == 200:
                    features = resp.json().get("features", [])
                    candidates = self._parse_photon_results(features)
                    if candidates:
                        self._cache[cache_key] = (now, candidates)
                        return candidates
        except Exception as e:
            logger.warning(f"Photon geocode request failed: {e}")

        # Fallback to fixtures if available
        nom = NominatimGeocoder(self.settings)
        fallback = nom._load_fixture_candidates(clean_q)
        return fallback[:limit]

    def _parse_photon_results(self, features: list[dict[str, Any]]) -> list[GeocodeCandidate]:
        results: list[GeocodeCandidate] = []
        for it in features:
            try:
                coords = it.get("geometry", {}).get("coordinates", [])
                if len(coords) < 2:
                    continue
                lon, lat = float(coords[0]), float(coords[1])
                props = it.get("properties", {})
                name = props.get("name", "").strip()
                if not name:
                    continue

                state = props.get("state")
                city = props.get("city") or props.get("town") or props.get("county")
                district = props.get("district") or props.get("county") or city or state
                country = props.get("country") or "India"
                cc = props.get("countrycode", "").lower()
                in_india = (cc == "in") or is_coordinate_in_india(lat, lon)

                parts = [name, city, state, country]
                disp = ", ".join([p for p in parts if p and p != name])
                full_disp = f"{name}, {disp}" if disp else name

                extent = props.get("extent")
                if extent and len(extent) == 4:
                    # extent is [min_lon, max_lat, max_lon, min_lat]
                    bbox = (float(extent[0]), float(extent[3]), float(extent[2]), float(extent[1]))
                else:
                    bbox = (lon - 0.05, lat - 0.05, lon + 0.05, lat + 0.05)

                h3_res = snap_to_h3({"type": "Point", "coordinates": [lon, lat]}, resolution=7)
                h3_cell = h3_res[0] if h3_res else None

                candidate = GeocodeCandidate(
                    display_name=full_disp,
                    lat=lat,
                    lon=lon,
                    bbox=bbox,
                    type=props.get("type") or props.get("osm_value") or "place",
                    state=state,
                    district=district,
                    country=country,
                    is_in_india=in_india,
                    h3_cell=h3_cell,
                )
                results.append(candidate)
            except Exception as ex:
                logger.debug(f"Failed parsing photon item: {ex}")
        return results


class MapboxGeocoder(GeocoderBase):
    """Mapbox geocoding provider — stub / alternative requiring mapbox_access_token."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or load_settings()

    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        if not self.settings.mapbox_access_token:
            photon = PhotonGeocoder(self.settings)
            return await photon.geocode(query, limit)
        photon = PhotonGeocoder(self.settings)
        return await photon.geocode(query, limit)


class ArcGISGeocoder(GeocoderBase):
    """ArcGIS World Geocoder — free, zero-key, high-coverage geocoding including Tier-2/3 Indian towns."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or load_settings()
        self.base_url = "https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates"

    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        clean_q = query.strip()
        if not clean_q:
            return []
        params: dict[str, Any] = {
            "SingleLine": clean_q,
            "f": "json",
            "outFields": "Match_addr,City,Region,Subregion,Country,CountryCode,Addr_type",
            "maxLocations": limit,
        }
        if self.settings.nominatim_country_codes and self.settings.nominatim_country_codes.lower() == "in":
            params["countryCode"] = "IND"

        async with httpx.AsyncClient(timeout=httpx.Timeout(4.5)) as client:
            resp = await client.get(self.base_url, params=params)
            if resp.status_code != 200:
                return []
            candidates_raw = resp.json().get("candidates", [])

        results: list[GeocodeCandidate] = []
        for item in candidates_raw:
            try:
                loc = item.get("location", {})
                lat = float(loc["y"])
                lon = float(loc["x"])
                attrs = item.get("attributes", {})
                ext = item.get("extent", {})
                if ext and all(k in ext for k in ("xmin", "ymin", "xmax", "ymax")):
                    bbox = (float(ext["xmin"]), float(ext["ymin"]), float(ext["xmax"]), float(ext["ymax"]))
                else:
                    bbox = (lon - 0.05, lat - 0.05, lon + 0.05, lat + 0.05)

                cc = str(attrs.get("CountryCode") or attrs.get("Country") or "").upper()
                in_india = (cc in ("IND", "IN")) or is_coordinate_in_india(lat, lon)
                country_name = "India" if cc in ("IND", "IN") else (attrs.get("Country") or ("India" if in_india else "International"))
                state = attrs.get("Region") or None
                district = attrs.get("Subregion") or attrs.get("City") or state
                addr = item.get("address") or attrs.get("Match_addr") or clean_q
                display_name = f"{addr}, {country_name}" if country_name and country_name.lower() not in addr.lower() else addr

                h3_res = snap_to_h3({"type": "Point", "coordinates": [lon, lat]}, resolution=7)
                h3_cell = h3_res[0] if h3_res else None

                results.append(
                    GeocodeCandidate(
                        display_name=display_name,
                        lat=lat,
                        lon=lon,
                        bbox=bbox,
                        type=str(attrs.get("Addr_type") or "place").lower(),
                        state=state,
                        district=district,
                        country=country_name,
                        is_in_india=in_india,
                        h3_cell=h3_cell,
                    )
                )
            except Exception as exc:
                logger.debug(f"Failed parsing ArcGIS candidate: {exc}")
        return results[:limit]


class OpenMeteoGeocoder(GeocoderBase):
    """Open-Meteo Geocoding API — free global place search fallback."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or load_settings()
        self.base_url = "https://geocoding-api.open-meteo.com/v1/search"

    async def geocode(self, query: str, limit: int = 5) -> list[GeocodeCandidate]:
        clean_q = query.strip()
        if not clean_q:
            return []
        params = {"name": clean_q, "count": limit, "language": "en", "format": "json"}
        async with httpx.AsyncClient(timeout=httpx.Timeout(4.0)) as client:
            resp = await client.get(self.base_url, params=params)
            if resp.status_code != 200:
                return []
            items = resp.json().get("results", [])

        results: list[GeocodeCandidate] = []
        for it in items:
            try:
                lat = float(it["latitude"])
                lon = float(it["longitude"])
                name = str(it.get("name") or clean_q)
                state = it.get("admin1")
                district = it.get("admin2") or name
                country = str(it.get("country") or "India")
                cc = str(it.get("country_code") or "").upper()
                in_india = (cc == "IN") or is_coordinate_in_india(lat, lon)
                parts = [p for p in (name, district if district != name else None, state, country) if p]
                display_name = ", ".join(parts)
                bbox = (lon - 0.05, lat - 0.05, lon + 0.05, lat + 0.05)
                h3_res = snap_to_h3({"type": "Point", "coordinates": [lon, lat]}, resolution=7)
                h3_cell = h3_res[0] if h3_res else None
                results.append(
                    GeocodeCandidate(
                        display_name=display_name,
                        lat=lat,
                        lon=lon,
                        bbox=bbox,
                        type="city",
                        state=state,
                        district=district,
                        country=country,
                        is_in_india=in_india,
                        h3_cell=h3_cell,
                    )
                )
            except Exception as exc:
                logger.debug(f"Failed parsing Open-Meteo geocode item: {exc}")
        return results[:limit]


def get_geocoder(settings: Settings | None = None) -> GeocoderBase:
    cfg = settings or load_settings()
    provider = cfg.geocode_provider.lower()
    if provider == "photon":
        return PhotonGeocoder(cfg)
    elif provider == "mapbox":
        return MapboxGeocoder(cfg)
    # Default to Nominatim (which has automatic instant Photon fallback on 429 / failure)
    return NominatimGeocoder(cfg)
