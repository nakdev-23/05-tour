"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatTHB, formatTHBCompact } from "@/lib/utils";

const AXIS = "var(--muted)";
const GRID = "var(--border)";

function TooltipBox({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; color?: string }>;
  label?: string;
  formatter: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-float">
      {label && <p className="mb-1 font-medium text-ink">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="tnum text-ink-soft">
          {formatter(p.value)}
        </p>
      ))}
    </div>
  );
}

export function RevenueChart({
  data,
}: {
  data: { month: string; revenue: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis
          dataKey="month"
          stroke={AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
        />
        <YAxis
          stroke={AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          tickFormatter={(v) => formatTHBCompact(Number(v))}
          width={56}
        />
        <Tooltip
          content={<TooltipBox formatter={formatTHB} />}
          cursor={{ stroke: "var(--primary)", strokeOpacity: 0.2 }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="var(--primary)"
          strokeWidth={2.5}
          fill="url(#revFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TopToursChart({
  data,
}: {
  data: { name: string; bookings: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 12, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
        <XAxis
          type="number"
          stroke={AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          stroke={AXIS}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          width={130}
        />
        <Tooltip
          content={<TooltipBox formatter={(v) => `${v} การจอง`} />}
          cursor={{ fill: "var(--surface-2)" }}
        />
        <Bar dataKey="bookings" fill="var(--accent)" radius={[0, 6, 6, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const PIE_COLORS: Record<string, string> = {
  confirmed: "var(--primary)",
  pending: "var(--warning)",
  completed: "var(--success)",
  cancelled: "var(--faint)",
};

export function StatusPie({
  data,
}: {
  data: { key: string; label: string; value: number }[];
}) {
  const filtered = data.filter((d) => d.value > 0);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={filtered}
          dataKey="value"
          nameKey="label"
          innerRadius={58}
          outerRadius={92}
          paddingAngle={2}
          stroke="var(--surface)"
          strokeWidth={2}
        >
          {filtered.map((d) => (
            <Cell key={d.key} fill={PIE_COLORS[d.key]} />
          ))}
        </Pie>
        <Tooltip content={<TooltipBox formatter={(v) => `${v} รายการ`} />} />
      </PieChart>
    </ResponsiveContainer>
  );
}
