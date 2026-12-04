"use client";

import React from "react";
import { Wind, Radio, ExternalLink, Calendar, AlertTriangle, ShieldCheck } from "lucide-react";
import { CycloneTelemetry } from "@/types";

interface CycloneWatchPanelProps {
  cycloneTelemetry: CycloneTelemetry;
}

export default function CycloneWatchPanel({ cycloneTelemetry }: CycloneWatchPanelProps) {
  const isWarning = cycloneTelemetry.active_alert_status === "ACTIVE CYCLONE WARNING";
  const isWatch =
    cycloneTelemetry.active_alert_status === "IMMINENT CYCLONE / DEPRESSION WATCH" ||
    cycloneTelemetry.imminent_outlook?.has_imminent_cyclone_threat;

  const statusBadgeStyle = isWarning
    ? "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/35"
    : isWatch
    ? "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/35"
    : "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/35";

  return (
    <section
      aria-label="Cyclone & Tropical Storm Watch"
      className="bg-[#0a0a0c]/95 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-2xl bg-[#0A84FF]/15 border border-[#0A84FF]/30 text-[#64D2FF] shrink-0">
            <Wind className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                Cyclone & Tropical Storm Watch
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-zinc-300 border border-white/[0.10]">
                <Radio className="h-3 w-3 text-[#64D2FF] animate-pulse" />
                Live Synoptic
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {cycloneTelemetry.monitoring_authority} • {cycloneTelemetry.location_name}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border self-start sm:self-center ${statusBadgeStyle}`}
        >
          {isWarning || isWatch ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <ShieldCheck className="h-3.5 w-3.5" />
          )}
          {cycloneTelemetry.active_alert_status}
        </span>
      </div>

      {/* Imminent Outlook Callout (if active or elevated gusts) */}
      {cycloneTelemetry.imminent_outlook?.headline && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
            isWarning
              ? "bg-[#FF453A]/10 border-[#FF453A]/30 text-rose-100"
              : isWatch
              ? "bg-[#FF9F0A]/10 border-[#FF9F0A]/30 text-amber-100"
              : "bg-white/[0.03] border-white/[0.08] text-zinc-200"
          }`}
        >
          <Wind className="h-4 w-4 shrink-0 mt-0.5 text-[#64D2FF]" />
          <span className="leading-relaxed">{cycloneTelemetry.imminent_outlook.headline}</span>
        </div>
      )}

      {/* 4 Spacious Apple KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
          <span className="text-[11px] font-medium text-zinc-400 block">Live Wind Gusts</span>
          <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
            {cycloneTelemetry.realtime_conditions.wind_gust_kmh}{" "}
            <span className="text-sm font-medium text-zinc-400">km/h</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">
            Sustained: {cycloneTelemetry.realtime_conditions.sustained_wind_kmh} km/h
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
          <span className="text-[11px] font-medium text-zinc-400 block">Sea-Level Pressure</span>
          <div className="text-2xl font-bold text-[#64D2FF] tabular-nums tracking-tight">
            {cycloneTelemetry.realtime_conditions.sea_level_pressure_hpa}{" "}
            <span className="text-sm font-medium text-zinc-400">hPa</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">
            Deficit: {cycloneTelemetry.realtime_conditions.pressure_drop_hpa} hPa from normal
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
          <span className="text-[11px] font-medium text-zinc-400 block">Synoptic Classification</span>
          <div className="text-base font-semibold text-white leading-snug pt-0.5">
            {cycloneTelemetry.realtime_conditions.imd_category}
          </div>
          <span className="text-[11px] text-zinc-500 block">
            Wind Direction: {cycloneTelemetry.realtime_conditions.wind_direction_deg}°
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
          <span className="text-[11px] font-medium text-zinc-400 block">15-Day Peak Forecast</span>
          <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
            {cycloneTelemetry.imminent_outlook.peak_forecast_wind_gust_kmh}{" "}
            <span className="text-sm font-medium text-zinc-400">km/h</span>
          </div>
          <span className="text-[11px] text-zinc-500 block">
            Expected on {cycloneTelemetry.imminent_outlook.peak_forecast_date}
          </span>
        </div>
      </div>

      {/* Active GDACS Tropical Cyclones in Basin */}
      {cycloneTelemetry.active_global_and_basin_cyclones &&
        cycloneTelemetry.active_global_and_basin_cyclones.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="font-semibold text-white flex items-center gap-2">
                <Radio className="h-3.5 w-3.5 text-[#FF453A] animate-pulse" />
                Active GDACS Tropical Cyclones in Basin
              </span>
              <span className="text-[11px] text-zinc-500">
                Source: Global Disaster Alert and Coordination System (gdacs.org)
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cycloneTelemetry.active_global_and_basin_cyclones.map((tc, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                    tc.in_impact_zone
                      ? "bg-[#FF453A]/10 border-[#FF453A]/35"
                      : "bg-white/[0.02] border-white/[0.07]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-white text-sm">{tc.name}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                            tc.alert_level === "Red"
                              ? "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/35"
                              : tc.alert_level === "Orange"
                              ? "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/35"
                              : "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/35"
                          }`}
                        >
                          {tc.alert_level} Alert
                        </span>
                        {tc.in_impact_zone && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FF453A]/20 text-rose-200 border border-[#FF453A]/40 font-semibold">
                            In Threat Zone
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-zinc-400 block mt-1">
                        {tc.imd_category} • Max Winds: {tc.max_wind_kmh} km/h
                      </span>
                    </div>
                    {tc.report_url && (
                      <a
                        href={tc.report_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#0A84FF] hover:underline flex items-center gap-1 shrink-0"
                      >
                        <span>GDACS</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/[0.06] text-zinc-400 tabular-nums">
                    <span>
                      Eye Distance: <strong className="text-white">{tc.distance_km} km</strong>
                    </span>
                    <span>
                      {tc.lat.toFixed(1)}°N, {tc.lon.toFixed(1)}°E
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* 10-Day Peak Wind Gust & Sea-Level Pressure Outlook (Full-width spacious grid) */}
      {cycloneTelemetry.imminent_outlook.forecast_15day &&
        cycloneTelemetry.imminent_outlook.forecast_15day.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="font-semibold text-white">
                10-Day Peak Wind Gust & Sea-Level Pressure Outlook
              </span>
              <span className="text-[11px] text-zinc-500">
                Open-Meteo Synoptic Forecast • Updated Real-Time
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {cycloneTelemetry.imminent_outlook.forecast_15day.slice(0, 10).map((day, idx) => {
                const gustPct = Math.min(100, Math.max(12, Math.round((day.max_wind_gust_kmh / 120) * 100)));
                const isHighRisk = day.max_wind_gust_kmh >= 62 || day.cyclone_risk_pct >= 45;
                const isModRisk = day.max_wind_gust_kmh >= 45 || day.cyclone_risk_pct >= 25;

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-center flex flex-col justify-between gap-1.5 ${
                      isHighRisk
                        ? "bg-[#FF453A]/10 border-[#FF453A]/40"
                        : isModRisk
                        ? "bg-[#FF9F0A]/10 border-[#FF9F0A]/35"
                        : "bg-white/[0.02] border-white/[0.06]"
                    }`}
                    title={`${day.date}: Gust ${day.max_wind_gust_kmh} km/h • Min SLP: ${day.min_pressure_hpa} hPa • ${day.imd_category}`}
                  >
                    <span className="text-[11px] font-medium text-zinc-400 whitespace-nowrap tabular-nums">
                      {day.date.length >= 10 ? day.date.slice(5) : day.date}
                    </span>
                    <div className="w-full h-14 bg-black/70 rounded-xl overflow-hidden flex items-end border border-white/[0.06] p-1">
                      <div
                        style={{ height: `${gustPct}%` }}
                        className={`w-full rounded-md transition-all ${
                          isHighRisk
                            ? "bg-[#FF453A]"
                            : isModRisk
                            ? "bg-[#FF9F0A]"
                            : "bg-[#0A84FF]"
                        }`}
                      />
                    </div>
                    <div className="space-y-0.5 tabular-nums">
                      <span className="text-xs font-bold text-white block whitespace-nowrap">
                        {day.max_wind_gust_kmh} <span className="text-[10px] font-normal text-zinc-400">km/h</span>
                      </span>
                      <span className="text-[10px] text-zinc-500 block whitespace-nowrap">
                        {day.min_pressure_hpa} hPa
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      {/* Historical Cyclone & Storm Archive (2021-2026 ERA5) */}
      {cycloneTelemetry.historical_archive && (
        <div className="space-y-4 pt-4 border-t border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
            <span className="font-semibold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#64D2FF]" />
              Historical Cyclone & Storm Archive (2021 – 2026 ERA5 Telemetry)
            </span>
            <span className="text-[11px] text-zinc-500 tabular-nums">
              {cycloneTelemetry.historical_archive.total_archived_days.toLocaleString()} Recorded Days
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block">Cyclonic Storm Days</span>
              <span className="text-xl font-bold text-[#FF453A] tabular-nums">
                {cycloneTelemetry.historical_archive.total_cyclonic_storm_days}
              </span>
              <span className="text-[11px] text-zinc-500 block">Winds ≥ 62 km/h</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block">Depression / Gale Days</span>
              <span className="text-xl font-bold text-[#FF9F0A] tabular-nums">
                {cycloneTelemetry.historical_archive.total_depression_gale_days}
              </span>
              <span className="text-[11px] text-zinc-500 block">Winds ≥ 50 km/h</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block">Max Gust Recorded</span>
              <span className="text-xl font-bold text-white tabular-nums">
                {cycloneTelemetry.historical_archive.max_historical_wind_gust_kmh} km/h
              </span>
              <span className="text-[11px] text-zinc-500 block">
                {cycloneTelemetry.historical_archive.max_historical_wind_date}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[11px] text-zinc-400 block">Lowest Pressure</span>
              <span className="text-xl font-bold text-[#64D2FF] tabular-nums">
                {cycloneTelemetry.historical_archive.min_historical_pressure_hpa} hPa
              </span>
              <span className="text-[11px] text-zinc-500 block">ERA5 Reanalysis</span>
            </div>
          </div>

          {cycloneTelemetry.historical_archive.yearly_trends &&
            cycloneTelemetry.historical_archive.yearly_trends.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-white/[0.04] text-[11px] font-medium text-zinc-400 border-b border-white/[0.07]">
                    <tr>
                      <th className="py-2.5 px-4 whitespace-nowrap">Year</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Storm Days (≥62 km/h)</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Gale Days (≥50 km/h)</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Peak Gust</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Lowest SLP</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Peak Date</th>
                      <th className="py-2.5 px-4 whitespace-nowrap">Intensity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {cycloneTelemetry.historical_archive.yearly_trends.map((yr, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{yr.year}</td>
                        <td className="py-2.5 px-4 text-[#FF453A] font-medium whitespace-nowrap">{yr.cyclonic_storm_days}</td>
                        <td className="py-2.5 px-4 text-[#FF9F0A] font-medium whitespace-nowrap">{yr.depression_gale_days}</td>
                        <td className="py-2.5 px-4 text-white font-semibold whitespace-nowrap">{yr.max_wind_gust_kmh} km/h</td>
                        <td className="py-2.5 px-4 text-[#64D2FF] whitespace-nowrap">{yr.min_pressure_hpa} hPa</td>
                        <td className="py-2.5 px-4 text-zinc-400 whitespace-nowrap">{yr.peak_date}</td>
                        <td className="py-2.5 px-4 text-zinc-300">{yr.peak_category}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </div>
      )}
    </section>
  );
}
