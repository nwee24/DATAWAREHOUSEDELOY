import React, { useState, useEffect } from 'react';
import { Clock, Download, PlaneTakeoff, Radar, Terminal } from 'lucide-react';

export function Header({ activeTab, onExportJson }) {
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().slice(17, 25) + ' UTC');
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const titleConfig = {
    overview: {
      icon: PlaneTakeoff,
      color: 'text-sky-400',
      title: 'The Flight Deck',
      sub: '// Executive Overview & Macro Operations',
    },
    risk: {
      icon: Radar,
      color: 'text-rose-400',
      title: 'Radar Screen',
      sub: '// Risk, Hazard Profile & Partner Analysis',
    },
    explorer: {
      icon: Terminal,
      color: 'text-amber-400',
      title: 'ATC Terminal',
      sub: '// Telemetry Stream & Flight Manifests',
    },
  };

  const curr = titleConfig[activeTab] || titleConfig.overview;
  const Icon = curr.icon;

  return (
    <header className="h-16 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur-md sticky top-0 z-30 px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${curr.color}`} />
        <div>
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            {curr.title}
            <span className="text-xs text-slate-400 font-normal font-mono">{curr.sub}</span>
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Monospaced FIDS UTC Clock */}
        <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-sky-300 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-sky-400" />
          <span>{utcTime || '00:00:00 UTC'}</span>
        </div>

        <button
          onClick={onExportJson}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 transition-all font-mono"
        >
          <Download className="w-3.5 h-3.5" />
          EXPORT JSON
        </button>
      </div>
    </header>
  );
}
