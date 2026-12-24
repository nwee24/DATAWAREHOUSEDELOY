import React from 'react';
import {
  PlaneTakeoff,
  AlertTriangle,
  Compass,
  Globe,
  CheckCircle2,
  TrendingUp,
  ShieldAlert,
  Share2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { KpiCard } from '../components/KpiCard';
import { KpiCardSkeleton, ChartSkeleton } from '../components/SkeletonLoader';

export function OverviewSection({ kpiData, trendData, loading }) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
        <ChartSkeleton height="h-[420px]" />
      </div>
    );
  }

  const isHighCancel = (kpiData?.cancel_rate || 0) > 3.0;

  return (
    <div className="space-y-6">
      {/* 4 Styled KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1 */}
        <KpiCard
          title="Total Flights Tracked"
          value={kpiData?.total_flights?.toLocaleString()}
          unit="ops"
          icon={PlaneTakeoff}
          subtext={
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>National Scheduled Traffic</span>
            </>
          }
        />

        {/* KPI 2 (Cancelled with Red Highlight if > 3%) */}
        <KpiCard
          title="Flight Cancellations"
          value={kpiData?.cancelled?.toLocaleString()}
          rate={kpiData?.cancel_rate}
          rateType="rose"
          icon={AlertTriangle}
          iconColor="text-rose-400"
          iconBg="bg-rose-500/10 border-rose-500/20"
          isAlert={isHighCancel}
          subtext={
            <>
              <TrendingUp className="w-3.5 h-3.5 text-rose-400" />
              <span>
                {isHighCancel ? 'Rate > 3% [HIGH RISK ALERT]' : 'Within threshold (≤ 3.00%)'}
              </span>
            </>
          }
        />

        {/* KPI 3 */}
        <KpiCard
          title="Diverted Flights"
          value={kpiData?.diverted?.toLocaleString()}
          rate={kpiData?.divert_rate}
          rateType="amber"
          icon={Compass}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10 border-amber-500/20"
          subtext={
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Alternate airport landings</span>
            </>
          }
        />

        {/* KPI 4 */}
        <KpiCard
          title="Active Air Corridors"
          value={kpiData?.total_routes?.toLocaleString()}
          unit="routes"
          icon={Globe}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10 border-emerald-500/20"
          subtext={
            <>
              <Share2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Airport Origin-Dest pairs</span>
            </>
          }
        />
      </div>

      {/* Hero Mixed Chart: Monthly Trend (Volume Bar + Cancellation Rate Line) */}
      <div className="rounded-2xl p-6 shadow-xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
              <h3 className="text-base font-bold text-white tracking-tight uppercase font-mono">
                National Flight Volume & Cancellation Volatility
              </h3>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Multi-axis Composed Metric: Scheduled Volume (Bar) vs Incident Cancellation Rate % (Line)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-3 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/30">
              COVID-19 SHOCKWAVE: APR 2020 (46.17%)
            </span>
          </div>
        </div>

        <div className="h-[380px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="#64748b"
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                angle={-35}
                textAnchor="end"
              />
              <YAxis
                yAxisId="left"
                stroke="#38bdf8"
                tick={{ fill: '#38bdf8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                label={{
                  value: 'VOLUME (OPS)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#38bdf8',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#f43f5e"
                tick={{ fill: '#f43f5e', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                tickFormatter={(val) => `${val}%`}
                label={{
                  value: 'CANCEL RATE %',
                  angle: 90,
                  position: 'insideRight',
                  fill: '#f43f5e',
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono',
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '10px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '12px',
                }}
                formatter={(value, name) => [
                  name === 'cancel_rate' ? `${value}%` : value.toLocaleString(),
                  name === 'cancel_rate' ? 'Cancellation Rate' : 'Total Volume',
                ]}
              />
              <Legend
                wrapperStyle={{
                  paddingTop: '16px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px',
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="total"
                name="Flight Volume"
                fill="#38bdf8"
                fillOpacity={0.4}
                radius={[4, 4, 0, 0]}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cancel_rate"
                name="Cancellation Rate %"
                stroke="#f43f5e"
                strokeWidth={2.5}
                dot={{ r: 2, fill: '#f43f5e' }}
                activeDot={{ r: 6, fill: '#f43f5e', stroke: '#fff', strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
