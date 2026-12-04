import type { CurrencyCode } from "@shared/types";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/utils";

interface DonutDatum {
  label: string;
  value: number;
  color: string;
  emoji: string;
}

export function CategoryDonut({
  data,
  total,
  currency,
}: {
  data: DonutDatum[];
  total: number;
  currency: CurrencyCode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative mx-auto h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={3}
              stroke="none"
              cornerRadius={6}
              animationDuration={900}
            >
              {data.map(entry => (
                <Cell key={entry.label} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const item = payload[0].payload as DonutDatum;
                return (
                  <div className="glass rounded-xl px-3 py-2 text-xs">
                    <p className="font-semibold">
                      {item.emoji} {item.label}
                    </p>
                    <p className="muted">{money(item.value, currency)} / month</p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] faint">per month</p>
            <p className="text-xl font-extrabold tracking-tight">{money(total, currency)}</p>
          </div>
        </div>
      </div>
      <ul className="grid flex-1 grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-1">
        {data.map(item => (
          <li key={item.label} className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: item.color }} />
              <span className="truncate muted">{item.label}</span>
            </span>
            <span className="shrink-0 font-semibold">
              {total > 0 ? Math.round((item.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
        {data.length === 0 && <li className="text-xs faint">Add subscriptions to see the split.</li>}
      </ul>
    </div>
  );
}

export function SpendBars({
  data,
  currency,
}: {
  data: { label: string; spend: number }[];
  currency: CurrencyCode;
}) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 4, left: -22, bottom: 0 }} barCategoryGap="28%">
          <defs>
            <linearGradient id="barFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F472B6" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#6366F1" stopOpacity={0.55} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--faint)", fontSize: 11, fontWeight: 600 }}
            dy={6}
          />
          <YAxis hide domain={[0, "dataMax + 400"]} />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)", radius: 8 }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="glass rounded-xl px-3 py-2 text-xs">
                  <p className="font-semibold">{label}</p>
                  <p className="muted">{money(Number(payload[0].value), currency)} / month</p>
                </div>
              );
            }}
          />
          <Bar dataKey="spend" fill="url(#barFill)" radius={[8, 8, 4, 4]} maxBarSize={38} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
