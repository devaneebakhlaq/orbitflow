"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Analytics } from "./use-analytics";

const COLORS = ["#7c4dff", "#22d3ee", "#f472b6", "#34d399", "#fbbf24"];
const axis = { stroke: "var(--muted)", fontSize: 11, tickLine: false, axisLine: false } as const;

function TooltipBox({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-semibold">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted capitalize">{p.name}</span>
          <span className="ml-auto font-semibold">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export function VelocityAreaChart({ data, height = 280 }: { data: Analytics["series"]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="gCompleted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c4dff" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#7c4dff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" {...axis} interval="preserveStartEnd" minTickGap={24} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<TooltipBox />} cursor={{ stroke: "#7c4dff", strokeDasharray: "4 4" }} />
        <Area type="monotone" dataKey="created" name="created" stroke="#22d3ee" strokeWidth={2} fill="url(#gCreated)" animationDuration={1200} />
        <Area type="monotone" dataKey="completed" name="completed" stroke="#7c4dff" strokeWidth={3} fill="url(#gCompleted)" animationDuration={1500} activeDot={{ r: 5, strokeWidth: 0, fill: "#22d3ee" }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function PriorityBarChart({ data }: { data: Analytics["priorities"] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 6, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#7c4dff" />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" {...axis} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip content={<TooltipBox />} cursor={{ fill: "rgba(124,77,255,0.08)" }} />
        <Bar dataKey="value" name="tasks" fill="url(#gBar)" radius={[8, 8, 0, 0]} animationDuration={1200} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusPie({ data }: { data: Analytics["statuses"] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={84} paddingAngle={4} stroke="none" animationDuration={1200}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<TooltipBox />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="font-display text-xl font-bold">{data.reduce((s, d) => s + d.value, 0)}</div>
            <div className="text-muted text-[11px]">tasks</div>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="truncate">{d.name}</span>
            <span className="text-muted ml-auto">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SignupsChart({ data }: { data: Analytics["series"] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="gSign" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f472b6" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#f472b6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" {...axis} minTickGap={30} />
        <YAxis {...axis} allowDecimals={false} domain={[0, (max: number) => Math.max(4, Math.ceil(max * 1.25))]} />
        <Tooltip content={<TooltipBox />} />
        <Area type="monotone" dataKey="totalUsers" name="users" stroke="#f472b6" strokeWidth={2.5} fill="url(#gSign)" animationDuration={1200} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
