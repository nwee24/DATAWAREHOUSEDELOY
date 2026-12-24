import React from 'react';
import { Radar as RadarIcon, Clock, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ChartSkeleton } from '../components/SkeletonLoader';

export function RiskSection({ topRoutes = [], timeblocks = [], codeshare = [], loading }) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton height="h-[380px]" />
          <ChartSkeleton height="h-[380px]" />
        </div>
        <ChartSkeleton height="h-[340px]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Top 10 Risky Routes Horizontal Bar Chart */}
        <div className="rounded-2xl p-6 shadow-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                <RadarIcon className="w-4 h-4 text-rose-400" />
                Top 10 High-Risk Air Corridors
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Ranked by cancellation rate % (Threshold ≥ 150 flights)
              </p>
            </div>
            <span className="text-xs font-mono text-rose-400 px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20">
              CRITICAL HAZARD
            </span>
          </div>

          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={topRoutes}
                margin={{ top: 10, right: 20, left: 30, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <YAxis
                  dataKey="route"
                  type="category"
                  stroke="#cbd5e1"
                  tick={{ fill: '#cbd5e1', fontSize: 10, fontFamily: 'JetBrains Mono', fontWeight: 600 }}
                  width={90}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                  }}
                  formatter={(val, name, props) => [
                    `${val}% (${props.payload.cancelled}/${props.payload.total} flights)`,
                    'Cancellation Rate',
                  ]}
                />
                <Bar
                  dataKey="cancel_rate"
                  fill="#f43f5e"
                  fillOpacity={0.8}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Card 2: Cancellation Hazard by Timeblock (Area Profile) */}
        <div className="rounded-2xl p-6 shadow-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-400" />
                Timeblock Hazard Profile
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Diurnal cascading delay pattern (Morning vs Evening)
              </p>
            </div>
            <span className="text-xs font-mono text-sky-400 px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
              24H CYCLE
            </span>
          </div>

          <div className="h-[360px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeblocks} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <defs>
                  <linearGradient id="timeColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="timeblock"
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'JetBrains Mono' }}
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis
                  stroke="#38bdf8"
                  tick={{ fill: '#38bdf8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '12px',
                  }}
                  formatter={(val) => [`${val}%`, 'Cancel Rate']}
                />
                <Area
                  type="monotone"
                  dataKey="cancel_rate"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#timeColor)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Codeshare Performance Audit */}
      <div className="rounded-2xl p-6 shadow-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold font-mono tracking-wider text-slate-200 uppercase flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              Codeshare Operations: Mainline vs Regional Partner Performance
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Comparing cancellation liabilities between mainline carriers and contracted operators
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
            PARTNER AUDIT
          </span>
        </div>

        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={codeshare} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="airline"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '12px',
                }}
                formatter={(val) => [`${val}%`, 'Cancellation Rate']}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: '10px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px',
                }}
              />
              <Bar
                dataKey="own_cancel_rate"
                name="Mainline Own Aircraft (%)"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="partner_cancel_rate"
                name="Partner Regional Flight (%)"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
