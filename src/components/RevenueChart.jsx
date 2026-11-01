'use client';
import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const RANGES = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
];

// Builds a day-by-day revenue + order-count series for the last `days` days.
function buildSeries(orders, days) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.push({
      date: d,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: 0,
      count: 0,
    });
  }

  orders.forEach((order) => {
    const created = new Date(order.createdAt);
    created.setHours(0, 0, 0, 0);
    const bucket = buckets.find((b) => b.date.getTime() === created.getTime());
    if (bucket) {
      bucket.revenue += order.totalPrice || 0;
      bucket.count += 1;
    }
  });

  return buckets;
}

// Sum of revenue for the `days` window immediately before the current one, for a trend comparison.
function previousPeriodTotal(orders, days) {
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() - days);
  const start = new Date(end);
  start.setDate(start.getDate() - days);

  return orders.reduce((sum, o) => {
    const created = new Date(o.createdAt);
    return created >= start && created < end ? sum + (o.totalPrice || 0) : sum;
  }, 0);
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const { revenue, count } = payload[0].payload;
  return (
    <div
      className="rounded-xl px-3.5 py-2.5 text-xs border"
      style={{
        background: 'var(--chart-tooltip-bg)',
        borderColor: 'var(--chart-tooltip-border)',
        boxShadow: '0 10px 24px rgba(0,0,0,0.12)',
        color: 'var(--foreground)',
      }}
    >
      <p className="font-medium mb-1">{label}</p>
      <p className="opacity-70">
        <span className="font-medium opacity-100">${revenue.toFixed(2)}</span> revenue
      </p>
      <p className="opacity-70">
        <span className="font-medium opacity-100">{count}</span> order{count !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

export default function RevenueChart({ orders }) {
  const [rangeIdx, setRangeIdx] = useState(1); // default 14D
  const days = RANGES[rangeIdx].days;

  const data = useMemo(() => buildSeries(orders, days), [orders, days]);
  const total = useMemo(() => data.reduce((sum, d) => sum + d.revenue, 0), [data]);
  const prevTotal = useMemo(() => previousPeriodTotal(orders, days), [orders, days]);

  const change =
    prevTotal === 0 ? (total > 0 ? 100 : 0) : ((total - prevTotal) / prevTotal) * 100;
  const isUp = change >= 0;

  const avgPerDay = total / days;
  const bestDay = data.reduce((best, d) => (d.revenue > best.revenue ? d : best), data[0] || {});

  return (
    <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-1.5">Revenue</h3>
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-medium text-gray-900">${total.toFixed(2)}</span>
            {prevTotal > 0 || total > 0 ? (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${
                  isUp ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'
                }`}
              >
                {isUp ? '↑' : '↓'} {Math.abs(change).toFixed(0)}%
              </span>
            ) : null}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">vs. previous {days} days</p>
        </div>

        <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1 shrink-0">
          {RANGES.map((r, i) => (
            <button
              key={r.label}
              onClick={() => setRangeIdx(i)}
              className={`text-xs px-2.5 py-1 rounded-md transition-all duration-150 ${
                i === rangeIdx
                  ? 'bg-white text-gray-900 shadow-sm font-medium'
                  : 'text-gray-400 hover:text-gray-700'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-56 mt-4 -ml-2">
        {total === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-gray-400">
            No revenue in this period yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--foreground)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--foreground)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                axisLine={false}
                tickLine={false}
                interval={days > 14 ? Math.ceil(days / 7) : 'preserveStartEnd'}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `$${v}`}
                width={48}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--chart-grid)', strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--foreground)"
                strokeWidth={2}
                fill="url(#revenueFill)"
                activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--background)' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {total > 0 && (
        <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Daily average</p>
            <p className="text-sm font-medium text-gray-900">${avgPerDay.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Best day</p>
            <p className="text-sm font-medium text-gray-900">
              {bestDay?.label} · ${bestDay?.revenue?.toFixed(2)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}