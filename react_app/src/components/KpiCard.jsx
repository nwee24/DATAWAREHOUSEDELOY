import React from 'react';

export function KpiCard({
  title,
  value,
  unit,
  rate,
  rateType = 'rose', // 'rose' | 'amber' | 'emerald'
  subtext,
  icon: Icon,
  iconColor = 'text-sky-400',
  iconBg = 'bg-sky-500/10 border-sky-500/20',
  isAlert = false,
}) {
  return (
    <div
      className={`rounded-2xl p-5 relative overflow-hidden backdrop-blur-md transition-all shadow-lg border ${
        isAlert
          ? 'bg-rose-950/20 border-rose-500/60 shadow-rose-950/30'
          : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between text-slate-400 mb-2.5">
        <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
          {title}
        </span>
        <div className={`p-2 rounded-lg border ${iconBg} ${iconColor}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline gap-2.5">
        <span
          className={`text-3xl font-extrabold font-mono tracking-tight ${
            isAlert ? 'text-rose-500' : 'text-white'
          }`}
        >
          {value ?? '--'}
        </span>
        {unit && <span className="text-xs font-mono text-slate-400">{unit}</span>}
        {rate !== undefined && (
          <span
            className={`text-xs font-mono px-2 py-0.5 rounded-full font-bold border ${
              rateType === 'rose'
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : rateType === 'amber'
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
            }`}
          >
            {rate}%
          </span>
        )}
      </div>

      {subtext && (
        <div className="mt-2.5 text-xs font-mono text-slate-400 flex items-center gap-1.5">
          {subtext}
        </div>
      )}
    </div>
  );
}
