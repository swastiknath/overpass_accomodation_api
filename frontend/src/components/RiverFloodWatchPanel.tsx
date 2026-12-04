"use client";

import React from "react";
import { Waves, Droplets, Calendar, Building2, Info, Radio } from "lucide-react";
import { RiverFloodTelemetry } from "@/types";

interface RiverFloodWatchPanelProps {
  riverTelemetry: RiverFloodTelemetry;
}

export default function RiverFloodWatchPanel({ riverTelemetry }: RiverFloodWatchPanelProps) {
  const stageBadgeStyle =
    riverTelemetry.current_stage === "danger"
      ? "bg-[#FF453A]/15 text-[#FF453A] border-[#FF453A]/35"
      : riverTelemetry.current_stage === "warning"
      ? "bg-[#FF9F0A]/15 text-[#FF9F0A] border-[#FF9F0A]/35"
      : "bg-[#30D158]/15 text-[#30D158] border-[#30D158]/35";

  return (
    <section
      aria-label="River Flow & Flood Watch"
      className="bg-[#0a0a0c]/95 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.75)] space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-2xl bg-[#64D2FF]/15 border border-[#64D2FF]/30 text-[#64D2FF] shrink-0">
            <Waves className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                City River Flow & Flood Watch
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-zinc-300 border border-white/[0.10]">
                <Radio className="h-3 w-3 text-[#64D2FF] animate-pulse" />
                {riverTelemetry.floodwatch_india?.live_cwc_telemetry
                  ? "Live FloodWatch India"
                  : "Live GloFAS Hydrological Feed"}
              </span>
              {riverTelemetry.cwc_station_code && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#0A84FF]/15 text-[#64D2FF] border border-[#0A84FF]/30">
                  CWC: {riverTelemetry.cwc_station_code}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              {riverTelemetry.has_river_in_city
                ? `${riverTelemetry.river_name}${
                    riverTelemetry.cwc_station ? ` — ${riverTelemetry.cwc_station}` : ""
                  } • Strictly scoped to ${riverTelemetry.city} municipal limits`
                : `Strict municipal perimeter filter active for ${riverTelemetry.city}`}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border self-start sm:self-center ${stageBadgeStyle}`}
        >
          {riverTelemetry.current_stage_label}
        </span>
      </div>

      {!riverTelemetry.has_river_in_city ? (
        <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#64D2FF]/10 border border-[#64D2FF]/25 text-[#64D2FF] shrink-0">
              <Info className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-white">
                No Major Perennial River Situated Within {riverTelemetry.city} Municipal Limits
              </h4>
              <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
                Distant basin waterways and outside gauge stations are excluded to prevent cross-region
                distortion. Local urban drainage and flash-runoff remain monitored.
              </p>
            </div>
          </div>
          {riverTelemetry.authorities?.flood && (
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-xs shrink-0">
              <span className="text-[11px] text-[#64D2FF] font-medium block">
                Drainage & Runoff Authority
              </span>
              <span className="font-semibold text-white block mt-0.5">
                {riverTelemetry.authorities.flood}
              </span>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* City Rivers Chips */}
          {riverTelemetry.rivers_in_city && riverTelemetry.rivers_in_city.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-zinc-400">Rivers inside city:</span>
              {riverTelemetry.rivers_in_city.map((r, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-full bg-[#64D2FF]/10 text-[#64D2FF] border border-[#64D2FF]/25 font-medium"
                >
                  {r}
                </span>
              ))}
              {riverTelemetry.upstream_control && (
                <span className="text-zinc-500 ml-1">
                  • Upstream Control: {riverTelemetry.upstream_control}
                </span>
              )}
            </div>
          )}

          {/* 4 Hydrological KPI Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
              <span className="text-[11px] font-medium text-zinc-400 block">Live River Discharge</span>
              <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {riverTelemetry.current_discharge_m3s !== null
                  ? `${riverTelemetry.current_discharge_m3s}`
                  : "N/A"}{" "}
                {riverTelemetry.current_discharge_m3s !== null && (
                  <span className="text-sm font-medium text-zinc-400">m³/s</span>
                )}
              </div>
              <span className="text-[11px] text-zinc-500 block tabular-nums">
                {riverTelemetry.current_discharge_cusecs !== null
                  ? `${riverTelemetry.current_discharge_cusecs.toLocaleString()} cusecs`
                  : "GloFAS Live"}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
              <span className="text-[11px] font-medium text-zinc-400 block">Water Level</span>
              <div className="text-2xl font-bold text-[#64D2FF] tabular-nums tracking-tight">
                {riverTelemetry.current_water_level_m !== null
                  ? `${riverTelemetry.current_water_level_m} m`
                  : "Streamflow"}
              </div>
              <span className="text-[11px] text-zinc-500 block">
                {riverTelemetry.danger_level_m
                  ? `Danger: ${riverTelemetry.danger_level_m} m`
                  : "Normal Channel Flow"}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
              <span className="text-[11px] font-medium text-zinc-400 block">Flow Anomaly vs Mean</span>
              <div
                className={`text-2xl font-bold tabular-nums tracking-tight ${
                  (riverTelemetry.historical_flow_stats?.flow_anomaly_pct || 0) > 25
                    ? "text-[#FF9F0A]"
                    : "text-[#30D158]"
                }`}
              >
                {riverTelemetry.historical_flow_stats?.flow_anomaly_pct !== null &&
                riverTelemetry.historical_flow_stats?.flow_anomaly_pct !== undefined
                  ? `${riverTelemetry.historical_flow_stats.flow_anomaly_pct > 0 ? "+" : ""}${
                      riverTelemetry.historical_flow_stats.flow_anomaly_pct
                    }%`
                  : "Baseline"}
              </div>
              <span className="text-[11px] text-zinc-500 block tabular-nums">
                2021–2026 Mean: {riverTelemetry.historical_flow_stats?.mean_discharge_m3s ?? "—"} m³/s
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] space-y-1">
              <span className="text-[11px] font-medium text-zinc-400 block">7-Day Peak Outlook</span>
              <div className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {riverTelemetry.peak_7d_discharge_m3s !== null
                  ? `${riverTelemetry.peak_7d_discharge_m3s}`
                  : "—"}{" "}
                {riverTelemetry.peak_7d_discharge_m3s !== null && (
                  <span className="text-sm font-medium text-zinc-400">m³/s</span>
                )}
              </div>
              <span className="text-[11px] text-zinc-500 block">
                {riverTelemetry.peak_7d_date} • {riverTelemetry.inflow_trend} Inflow
              </span>
            </div>
          </div>

          {/* Prediction Summary */}
          {riverTelemetry.prediction_summary && (
            <div className="p-4 rounded-2xl bg-[#64D2FF]/10 border border-[#64D2FF]/25 text-xs text-cyan-100 flex items-start gap-3">
              <Droplets className="h-4 w-4 text-[#64D2FF] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{riverTelemetry.prediction_summary}</span>
            </div>
          )}

          {/* 10-Day Forward River Discharge Trajectory */}
          {riverTelemetry.forecast_15day && riverTelemetry.forecast_15day.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="font-semibold text-white">
                  10-Day Forward River Discharge Trajectory (m³/s)
                </span>
                <span className="text-[11px] text-zinc-500">Copernicus GloFAS • Updated Daily</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {riverTelemetry.forecast_15day.slice(0, 10).map((pt, idx) => {
                  const maxObs = Math.max(
                    ...riverTelemetry.forecast_15day.slice(0, 10).map((p) => p.discharge_m3s || 1),
                    10
                  );
                  const pct = Math.min(100, Math.max(15, Math.round(((pt.discharge_m3s || 0) / maxObs) * 100)));
                  const barColor =
                    pt.stage === "danger"
                      ? "bg-[#FF453A]"
                      : pt.stage === "warning"
                      ? "bg-[#FF9F0A]"
                      : "bg-[#64D2FF]";

                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col items-center justify-between gap-1.5 text-center"
                      title={`${pt.date}: ${pt.discharge_m3s} m³/s (${pt.discharge_cusecs} cusecs)`}
                    >
                      <span className="text-[11px] font-medium text-zinc-400 whitespace-nowrap tabular-nums">
                        {pt.date.length >= 10 ? pt.date.slice(5) : pt.date}
                      </span>
                      <div className="w-full h-14 bg-black/70 rounded-xl overflow-hidden flex items-end border border-white/[0.06] p-1">
                        <div style={{ height: `${pct}%` }} className={`w-full rounded-md ${barColor}`} />
                      </div>
                      <div className="space-y-0.5 tabular-nums">
                        <span className="text-xs font-bold text-white block whitespace-nowrap">
                          {pt.discharge_m3s} <span className="text-[10px] font-normal text-zinc-400">m³/s</span>
                        </span>
                        <span className="text-[10px] text-zinc-500 block capitalize">{pt.stage}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multi-Year Historical River Flow Archive */}
          {riverTelemetry.historical_flow_stats?.yearly_flow_trends &&
            riverTelemetry.historical_flow_stats.yearly_flow_trends.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                  <span className="font-semibold text-white flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#64D2FF]" />
                    Multi-Year Historical River Flow Archive (2021 – 2026 GloFAS)
                  </span>
                  <span className="text-[11px] text-zinc-500 tabular-nums">
                    {riverTelemetry.historical_flow_stats.total_observed_days.toLocaleString()} Daily Records
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/[0.07]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-white/[0.04] text-[11px] font-medium text-zinc-400 border-b border-white/[0.07]">
                      <tr>
                        <th className="py-2.5 px-4 whitespace-nowrap">Year</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Mean Discharge</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Peak Discharge</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Peak Cusecs</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Peak Date</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">High Flow Days</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {riverTelemetry.historical_flow_stats.yearly_flow_trends.map((yr, idx) => (
                        <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5 px-4 font-semibold text-white whitespace-nowrap">{yr.year}</td>
                          <td className="py-2.5 px-4 text-[#64D2FF] whitespace-nowrap">{yr.mean_discharge_m3s} m³/s</td>
                          <td className="py-2.5 px-4 text-white font-semibold whitespace-nowrap">{yr.peak_discharge_m3s} m³/s</td>
                          <td className="py-2.5 px-4 text-zinc-400 whitespace-nowrap">{yr.peak_discharge_cusecs?.toLocaleString()}</td>
                          <td className="py-2.5 px-4 text-zinc-400 whitespace-nowrap">{yr.peak_date}</td>
                          <td className="py-2.5 px-4 text-[#FF9F0A] font-semibold whitespace-nowrap">{yr.high_flow_days}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          {riverTelemetry.authorities && (
            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
              <Building2 className="h-3.5 w-3.5 text-[#64D2FF]" />
              <span>
                Flood Authority: <strong className="text-zinc-200">{riverTelemetry.authorities.flood}</strong>
              </span>
              {riverTelemetry.authorities.earthquake && (
                <span>
                  • Seismology: <strong className="text-zinc-200">{riverTelemetry.authorities.earthquake}</strong>
                </span>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
