import React, { useState } from 'react';
import { Terminal, Search, Download } from 'lucide-react';
import { TableRowSkeleton } from '../components/SkeletonLoader';

export function FlightExplorerSection({
  flightsData,
  loading,
  statusFilter,
  searchTerm,
  page,
  onStatusChange,
  onSearchChange,
  onPageChange,
  onExportJson,
}) {
  const items = flightsData?.items || [];
  const totalRecords = flightsData?.total_records || 0;
  const totalPages = flightsData?.total_pages || 1;

  return (
    <div className="rounded-2xl p-6 shadow-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold font-mono tracking-wider text-white uppercase flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            Live Flight Telemetry Stream (Fact_Flight)
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            Direct query stream into the physical data warehouse
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Select */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">STATUS: ALL</option>
            <option value="completed">COMPLETED</option>
            <option value="cancelled">CANCELLED</option>
            <option value="diverted">DIVERTED</option>
          </select>

          {/* Search Input */}
          <div className="relative w-64">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Flight#, Sân bay..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          </div>

          {/* Export JSON Button */}
          <button
            onClick={onExportJson}
            className="px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 text-xs font-mono font-semibold transition-all inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT JSON
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800/80">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-900/90 text-slate-400 uppercase tracking-wider font-bold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3 text-sky-400">FLIGHT #</th>
              <th className="px-4 py-3">SCHEDULE DATE</th>
              <th className="px-4 py-3">CARRIER (MKT / OPR)</th>
              <th className="px-4 py-3">ORIGIN AIRPORT</th>
              <th className="px-4 py-3">DEST AIRPORT</th>
              <th className="px-4 py-3">SLOT TIME</th>
              <th className="px-4 py-3">DISTANCE</th>
              <th className="px-4 py-3 text-center">ATC STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} />)
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-slate-500 font-mono">
                  NO TELEMETRY MATCHED FILTER
                </td>
              </tr>
            ) : (
              items.map((row) => {
                let badge = null;
                if (row.status === 'Completed') {
                  badge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      COMPLETED
                    </span>
                  );
                } else if (row.status === 'Cancelled') {
                  badge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                      CANCELLED
                    </span>
                  );
                } else {
                  badge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      DIVERTED
                    </span>
                  );
                }

                return (
                  <tr key={row.flight_key} className="hover:bg-slate-900/60 transition-colors">
                    <td className="px-4 py-3 font-bold text-sky-400">{row.flight_no}</td>
                    <td className="px-4 py-3 text-slate-300">{row.date}</td>
                    <td className="px-4 py-3 text-slate-300 font-semibold">{row.airline}</td>
                    <td className="px-4 py-3 text-slate-200">{row.origin}</td>
                    <td className="px-4 py-3 text-slate-200">{row.dest}</td>
                    <td className="px-4 py-3 text-slate-400">{row.dep_time}</td>
                    <td className="px-4 py-3 text-slate-400">{row.distance}</td>
                    <td className="px-4 py-3 text-center">{badge}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2">
        <div>
          Telemetry: {((page - 1) * 15 + 1).toLocaleString()} -{' '}
          {Math.min(page * 15, totalRecords).toLocaleString()} of {totalRecords.toLocaleString()}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            &larr; PREV
          </button>
          <span className="px-2 font-bold text-sky-400">
            {page} / {totalPages.toLocaleString()}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            NEXT &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
