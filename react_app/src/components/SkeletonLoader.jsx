import React from 'react';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-slate-800/80 ${className}`}
      aria-hidden="true"
    />
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="rounded-2xl p-5 bg-slate-900/60 border border-slate-850 space-y-3">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-36" />
      <Skeleton className="h-4 w-44" />
    </div>
  );
}

export function ChartSkeleton({ height = 'h-[360px]' }) {
  return (
    <div className={`rounded-2xl p-6 bg-slate-900/60 border border-slate-800 space-y-4 ${height} flex flex-col justify-between`}>
      <div className="flex justify-between items-center">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-6 w-20 rounded" />
      </div>
      <div className="flex-1 flex items-end gap-3 pt-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton
            key={i}
            className="flex-1"
            style={{ height: `${20 + (i % 5) * 16}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 8 }) {
  return (
    <tr className="animate-pulse border-b border-slate-800/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <Skeleton className="h-3.5 w-full max-w-[100px]" />
        </td>
      ))}
    </tr>
  );
}
