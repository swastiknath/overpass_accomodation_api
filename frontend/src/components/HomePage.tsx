"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  MapPin,
  ShieldCheck,
  Waves,
  Wind,
  Activity,
  Gavel,
  Sparkles,
  Building2,
  ArrowRight,
  Globe,
  Loader2,
  Compass,
} from "lucide-react";
import { fetchGeocode } from "@/lib/api";
import { GeocodeCandidate } from "@/types";

interface HomePageProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

const FEATURED_DESTINATIONS = [
  { name: "Manali", region: "Himachal Pradesh, India", tag: "Himalayan Basin" },
  { name: "Mumbai", region: "Maharashtra, India", tag: "Coastal Metro" },
  { name: "Rishikesh", region: "Uttarakhand, India", tag: "Ganga Corridor" },
  { name: "Kathmandu", region: "Bagmati, Nepal", tag: "Seismic Zone" },
  { name: "Paris", region: "Île-de-France, France", tag: "European Hub" },
  { name: "Tokyo", region: "Kanto, Japan", tag: "Pacific Ring" },
];

const CAPABILITIES = [
  {
    icon: Waves,
    title: "Live River & Flood Telemetry",
    desc: "CWC FloodWatch India gauges & Open-Meteo GloFAS 2021–2026 river discharge restricted strictly to rivers within city limits.",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: Wind,
    title: "Cyclone & Synoptic Watch",
    desc: "GDACS Tropical Cyclone tracks, NDMA SACHET CAP bulletins, 15-day storm projections, and ERA5 multi-year archive.",
    accent: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
  {
    icon: Activity,
    title: "Seismic & Thermal Hazards",
    desc: "NCS India & USGS seismic feeds combined with NASA FIRMS / FSI Vanagni active thermal fire anomalies.",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: Gavel,
    title: "Real-Time & Longitudinal Crime",
    desc: "NCRB & World Bank UNODC indicators blended with live local police dispatches and multi-year incident telemetry.",
    accent: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
  {
    icon: Sparkles,
    title: "Verified AI Intelligence Brief",
    desc: "Deterministic fusion scores narrated and cross-verified by LLM agents with strict zero-fabrication grounding.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: Building2,
    title: "Safety-Ranked Accommodations",
    desc: "Per-property hazard exposure scoring balanced against traveler ratings, emergency proximity, and price tiers.",
    accent: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
];

export default function HomePage({ onSearch, isLoading = false }: HomePageProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodeCandidate[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsFetching(true);
        const results = await fetchGeocode(trimmed);
        setSuggestions(results || []);
        setIsOpen(true);
        setSelectedIndex(-1);
      } catch {
        setSuggestions([]);
      } finally {
        setIsFetching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex >= 0 && suggestions[selectedIndex]) {
      setIsOpen(false);
      onSearch(suggestions[selectedIndex].display_name);
      return;
    }
    if (query.trim()) {
      setIsOpen(false);
      onSearch(query.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-8 sm:py-14">
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-emerald-500/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 right-1/4 w-[420px] h-[320px] rounded-full bg-cyan-500/10 blur-[110px]"
      />

      <div className="relative max-w-5xl mx-auto space-y-12">
        {/* Hero Header */}
        <div className="text-center space-y-5 px-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold tracking-wide">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>Real-Time Multi-Hazard & Accommodation Intelligence</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Know the ground truth{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              before you stay.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-zinc-400 leading-relaxed">
            Live hydrological gauges, cyclone trajectories, seismic and wildfire feeds,
            official crime telemetry, and safety-ranked stays synthesized into one deterministic briefing.
          </p>
        </div>

        {/* Hero Search Box */}
        <div ref={containerRef} className="max-w-2xl mx-auto relative z-30">
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-emerald-500/40 via-cyan-500/30 to-teal-500/40 opacity-60 group-focus-within:opacity-100 blur-sm transition duration-300" />
            <div className="relative flex items-center bg-zinc-950/95 border border-white/15 rounded-2xl p-2 shadow-2xl">
              <div className="pl-3 pr-2 text-emerald-400">
                {isFetching || isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Compass className="h-5 w-5" />
                )}
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setIsOpen(true)}
                placeholder="Search any city or destination (e.g., Manali, Mumbai, Paris, Tokyo)..."
                aria-label="Search destination"
                className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none py-2.5 px-2"
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-bold text-sm transition cursor-pointer shrink-0"
              >
                <span>Analyze</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Autocomplete Dropdown */}
          {isOpen && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-zinc-950/95 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden z-40">
              {suggestions.map((cand, idx) => (
                <button
                  key={`${cand.lat}-${cand.lon}-${idx}`}
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSearch(cand.display_name);
                  }}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 text-sm transition border-b border-white/[0.05] last:border-b-0 ${
                    idx === selectedIndex
                      ? "bg-emerald-500/15 text-white"
                      : "text-zinc-300 hover:bg-white/[0.05]"
                  }`}
                >
                  <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-white truncate">
                      {cand.display_name.split(",")[0]}
                    </div>
                    <div className="text-xs text-zinc-400 truncate">{cand.display_name}</div>
                  </div>
                  <Globe className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {/* Quick-Launch Destinations */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-zinc-500 mr-1">Quick launch:</span>
            {FEATURED_DESTINATIONS.map((dest) => (
              <button
                key={dest.name}
                type="button"
                onClick={() => onSearch(dest.name)}
                className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 border border-white/[0.08] hover:border-emerald-500/40 text-xs text-zinc-300 hover:text-white transition cursor-pointer"
              >
                <MapPin className="h-3 w-3 text-emerald-400" />
                <span className="font-semibold">{dest.name}</span>
                <span className="text-[10px] text-zinc-500 group-hover:text-emerald-300/80 hidden sm:inline">
                  {dest.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Intelligence Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="p-5 rounded-2xl bg-black/50 backdrop-blur-xl border border-white/[0.08] hover:border-white/[0.16] transition space-y-3"
              >
                <div className={`inline-flex p-2.5 rounded-xl border ${cap.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-white tracking-tight">{cap.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{cap.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Trust Footer Strip */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-zinc-500 pt-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            100% Live Telemetry — Zero Synthetic Scores
          </span>
          <span>•</span>
          <span>CWC FloodWatch India & GloFAS</span>
          <span>•</span>
          <span>GDACS & NDMA SACHET</span>
          <span>•</span>
          <span>USGS / NCS & NASA FIRMS</span>
          <span>•</span>
          <span>NCRB & World Bank UNODC</span>
        </div>
      </div>
    </div>
  );
}
