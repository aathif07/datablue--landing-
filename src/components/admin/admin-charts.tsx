"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Activity } from "lucide-react";

const PRIMARY_CHART = "hsl(160, 84%, 45%)";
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
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

export default function AdminCharts({ data }: { data: { label: string; total: number }[] }) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[280px] text-muted-foreground">
        <Activity className="h-10 w-10 mb-3 opacity-40" />
        <p className="text-sm font-mono">No job data for the last 30 days</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="adminGreenGradient" x1="0" y1="0" x2="1" y2="1">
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
          allowDecimals={false}
        />
        <Tooltip content={<ChartTooltip />} />
        <Area
          type="monotone"
          dataKey="total"
          name="Jobs"
          stroke={PRIMARY_CHART}
          strokeWidth={2}
          fill="url(#adminGreenGradient)"
          dot={{ fill: PRIMARY_CHART, r: 2 }}
          activeDot={{ r: 5, fill: PRIMARY_CHART }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
