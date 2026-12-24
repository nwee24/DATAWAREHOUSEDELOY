import React from 'react';
import { LayoutDashboard, Radar, Terminal, Plane } from 'lucide-react';

export function Sidebar({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'overview', label: 'The Flight Deck', sec: 'SEC-A', icon: LayoutDashboard },
    { id: 'risk', label: 'Radar Screen', sec: 'SEC-B', icon: Radar },
    { id: 'explorer', label: 'ATC Terminal', sec: 'SEC-C', icon: Terminal },
  ];

  return (
    <aside className="w-64 bg-slate-950/95 border-r border-slate-800/80 flex flex-col justify-between shrink-0 fixed inset-y-0 z-40 backdrop-blur-md">
      <div>
        {/* Brand & Radar Beacon */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-slate-800/80 bg-slate-900/40">
          <div className="relative w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/30 to-sky-500/0 animate-spin" style={{ animationDuration: '4s' }}></div>
            <Plane className="w-4 h-4 text-sky-400 relative z-10" />
          </div>
          <div>
            <div className="font-black text-sm tracking-wider uppercase text-white flex items-center gap-1.5">
              AERO-ATC <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 font-mono">v2.0</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono tracking-tight">OPERATIONS COMMAND</p>
          </div>
        </div>

        {/* Modules Navigation */}
        <nav className="p-3 space-y-1.5">
          <p className="px-3 py-2 text-[10px] font-semibold tracking-wider uppercase text-slate-400 font-mono">
            COMMAND MODULES
          </p>

          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group border ${
                  isActive
                    ? 'bg-sky-500/10 text-sky-400 border-sky-500/20 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span>{tab.label}</span>
                <span
                  className={`ml-auto text-[10px] font-mono ${
                    isActive ? 'text-sky-300' : 'text-slate-400 group-hover:text-slate-300'
                  }`}
                >
                  {tab.sec}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Feed Status */}
        <div className="px-4 py-3 mx-3 mt-4 rounded-xl bg-slate-900/50 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-slate-400 font-mono">FEED STATUS:</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-mono font-bold text-[10px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> LIVE
            </span>
          </div>
          <p className="text-[11px] text-slate-300 font-mono">460,000 Flights Online</p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/30">
        <div className="flex items-center gap-2.5 text-xs">
          <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 font-mono text-xs font-bold">
            AC
          </div>
          <div>
            <p className="font-medium text-slate-200">Air Traffic Control</p>
            <p className="text-[10px] text-slate-400 font-mono">US DOT National DW</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
