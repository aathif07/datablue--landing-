"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { Activity } from "lucide-react";

const PRIMARY_CHART = "hsl(160, 84%, 45%)";
const SECONDARY_CHART = "hsl(270, 65%, 55%)";
const GRID_STROKE = "hsl(var(--border))";
const AXIS_TICK = "hsl(var(--muted-foreground))";

interface TooltipProps { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string; }

function ChartTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border border-border bg-card px-3 py-2 shadow-md">
      <p className="text-xs text-muted-foreground mb-1 font-mono">{label}</p>
      {payload.map((entry, i: number) => (
        <p key={i} className="text-sm font-bold font-mono" style={{ color: entry.color }}>
          {entry.name}: {entry.name === "Revenue" ? `₹${(entry.value / 100).toLocaleString()}` : entry.value}
        </p>
      ))}
    </div>
  );
}

export function RevenueTimelineChart({
  data,
}: {
  data: { label: string; revenue: number; new_subscribers: number; churned: number }[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
        <Activity className="h-10 w-10 mb-3 opacity-40" />
        <p className="text-sm font-mono">No revenue data yet</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="revenueGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.1} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
        <XAxis
          dataKey="label"
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
        />
        <YAxis
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
          tickFormatter={(v: number) => `₹${(v / 100).toLocaleString()}`}
        />
        <Tooltip content={<ChartTooltip />} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke={PRIMARY_CHART}
          strokeWidth={2}
          fill="url(#revenueGradient)"
          dot={{ fill: PRIMARY_CHART, r: 1.5 }}
          activeDot={{ r: 4, fill: PRIMARY_CHART }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PlanBreakdownChart({
  data,
}: {
  data: { plan_name: string; subscribers: number; mrr: number }[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
        <Activity className="h-10 w-10 mb-3 opacity-40" />
        <p className="text-sm font-mono">No plan data yet</p>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    name: d.plan_name,
    mrr: d.mrr,
    subscribers: d.subscribers,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
        <XAxis
          dataKey="name"
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
        />
        <YAxis
          tick={{ fill: AXIS_TICK, fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: GRID_STROKE }}
          tickFormatter={(v: number) => `₹${(v / 100).toLocaleString()}`}
        />
        <Tooltip content={<ChartTooltip />} />
        <Bar
          dataKey="mrr"
          name="Revenue"
          fill={PRIMARY_CHART}
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
