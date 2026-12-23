"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { monthLabel } from "@/lib/format";
import { Skeleton } from "@/components/ui";

export const PALETTE = ["#232d68", "#f2ae1c", "#17795a", "#c3352b", "#7b8fb5", "#8a5d00"];

export function PageHeader({ title, text, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="rounded-xl bg-paper/80 px-3 py-1.5 -mx-3 -my-1.5">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        {text && <p className="mt-1 text-mute">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, sub, value, icon: Icon, loading, tone = "bg-nil-100 text-nil-800" }) {
  return (
    <div className="notch flex items-center gap-3 p-4">
      <span className="absolute right-[7px] top-[7px] size-2.5 rounded-full border-2 border-nil-950 bg-paper" />
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon size={20} /></span>
      <div className="min-w-0">
        <p className="text-[13px] leading-tight text-mute">{label}</p>
        {loading ? <Skeleton className="mt-1 h-7 w-20" /> : <p className="font-display whitespace-nowrap text-xl font-extrabold xl:text-2xl">{value}</p>}
        {sub && !loading && <p className="text-xs leading-tight text-mute">{sub}</p>}
      </div>
    </div>
  );
}

export function ChartCard({ title, loading, empty, children, className = "" }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      <div className="h-64">
        {loading ? <Skeleton className="size-full" /> : empty ? <p className="grid h-full place-items-center text-sm text-mute">No data yet</p> : (
          <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
        )}
      </div>
    </section>
  );
}

const axis = { fontSize: 12, fill: "#5b6485" };

export function MonthlyBars({ data, keys, loading, title }) {
  const rows = (data || []).map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <ChartCard title={title} loading={loading} empty={!rows.length}>
      <BarChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f1" vertical={false} />
        <XAxis dataKey="label" tick={axis} /><YAxis tick={axis} allowDecimals={false} width={44} />
        <Tooltip />
        {keys.length > 1 && <Legend />}
        {keys.map(([key, name], i) => <Bar key={key} dataKey={key} name={name} fill={PALETTE[i]} radius={[6, 6, 0, 0]} />)}
      </BarChart>
    </ChartCard>
  );
}

export function MonthlyLine({ data, dataKey, name, loading, title }) {
  const rows = (data || []).map((d) => ({ ...d, label: monthLabel(d.month) }));
  return (
    <ChartCard title={title} loading={loading} empty={!rows.length}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f1" vertical={false} />
        <XAxis dataKey="label" tick={axis} /><YAxis tick={axis} width={52} />
        <Tooltip formatter={(v) => `৳${Number(v).toLocaleString()}`} />
        <Line type="monotone" dataKey={dataKey} name={name} stroke="#232d68" strokeWidth={3} dot={{ r: 4, fill: "#f2ae1c", stroke: "#11173a" }} />
      </LineChart>
    </ChartCard>
  );
}

export function Breakdown({ data, loading, title }) {
  return (
    <ChartCard title={title} loading={loading} empty={!data?.length}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
          {(data || []).map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="#fff" />)}
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    </ChartCard>
  );
}

export function HorizontalBars({ data, loading, title }) {
  return (
    <ChartCard title={title} loading={loading} empty={!data?.length}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e6e9f1" horizontal={false} />
        <XAxis type="number" tick={axis} allowDecimals={false} /><YAxis type="category" dataKey="name" tick={axis} width={110} />
        <Tooltip />
        <Bar dataKey="count" name="Listings" fill="#232d68" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ChartCard>
  );
}

export function Toolbar({ children }) {
  return <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">{children}</div>;
}
