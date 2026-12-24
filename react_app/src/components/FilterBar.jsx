import React from 'react';
import { Filter } from 'lucide-react';

export function FilterBar({
  years = [],
  airlines = [],
  selectedYear,
  selectedAirline,
  onYearChange,
  onAirlineChange,
  onReset,
}) {
  return (
    <section className="bg-slate-900/30 border-b border-slate-800/60 px-8 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono">
            <Filter className="w-3.5 h-3.5 text-sky-400" />
            <span>FILTER CONSOLE:</span>
          </div>

          {/* Select Year */}
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500 transition-colors"
          >
            <option value="">ALL YEARS (2018 - 2022)</option>
            {years.map((y) => (
              <option key={y} value={y}>
                YEAR {y}
              </option>
            ))}
          </select>

          {/* Select Airline */}
          <select
            value={selectedAirline}
            onChange={(e) => onAirlineChange(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500 transition-colors"
          >
            <option value="">ALL AIRLINES (CARRIERS)</option>
            {airlines.map((a) => (
              <option key={a.code} value={a.code}>
                {a.code} ({a.key})
              </option>
            ))}
          </select>

          {/* Reset Button */}
          <button
            onClick={onReset}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            [RESET]
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-sky-400"></span>
          <span>STAR SCHEMA ARCHITECTURE // FLIGHTDW</span>
        </div>
      </div>
    </section>
  );
}
