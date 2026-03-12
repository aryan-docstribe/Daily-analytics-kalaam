import { ChartColumnBig, TrendingUp } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const weeklyTrend = [
  { day: "Mon", outreach: 25, bookings: 8 },
  { day: "Tue", outreach: 45, bookings: 12 },
  { day: "Wed", outreach: 68, bookings: 24 },
  { day: "Thu", outreach: 90, bookings: 40 },
  { day: "Fri", outreach: 105, bookings: 56 },
  { day: "Sat", outreach: 118, bookings: 72 },
  { day: "Sun", outreach: 82, bookings: 96 },
];

const monthlyTrend = [
  { week: "Week 1", outreach: 190, connected: 164, visits: 178, bookings: 140 },
  { week: "Week 2", outreach: 224, connected: 188, visits: 205, bookings: 158 },
  { week: "Week 3", outreach: 248, connected: 202, visits: 229, bookings: 170 },
];

function SectionCard({ title, subtitle, icon: Icon, filterLabel, children }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_8px_20px_rgba(15,23,42,0.06)] sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="rounded-xl bg-slate-100 p-2 text-[#235386]">
            <Icon className="h-4 w-4" />
          </span>
          <h3 className="text-lg font-bold text-[#163f70] sm:text-[1.7rem]">{title} {subtitle ? <span className="text-[#49698e]">{subtitle}</span> : null}</h3>
        </div>
        <button className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#234b79] hover:bg-slate-100 sm:text-sm">
          {filterLabel}
        </button>
      </div>
      <div className="h-[250px] rounded-xl border border-slate-200 bg-white p-2 sm:p-3">{children}</div>
    </article>
  );
}

export function TopTrendsSection() {
  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <SectionCard title="Client Performance Trends" icon={TrendingUp} filterLabel="Last 7 Days">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="outreachArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2f6db3" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#2f6db3" stopOpacity={0.03} />
              </linearGradient>
              <linearGradient id="bookingArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2da6b7" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#2da6b7" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f3" />
            <XAxis dataKey="day" tick={{ fill: "#38597f", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#38597f", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="outreach" stroke="#2f6db3" strokeWidth={2.2} fill="url(#outreachArea)" name="Outreach" />
            <Area type="monotone" dataKey="bookings" stroke="#2da6b7" strokeWidth={2.2} fill="url(#bookingArea)" name="Bookings" />
          </AreaChart>
        </ResponsiveContainer>
      </SectionCard>

      <SectionCard title="Monthly Performance" subtitle="(Last 30 Days)" icon={ChartColumnBig} filterLabel="Last 30 Days">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={monthlyTrend} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={6}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbe7f3" />
            <XAxis dataKey="week" tick={{ fill: "#38597f", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#38597f", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="outreach" fill="#2f6db3" radius={[6, 6, 0, 0]} />
            <Bar dataKey="connected" fill="#5da2d8" radius={[6, 6, 0, 0]} />
            <Bar dataKey="visits" fill="#49aeb4" radius={[6, 6, 0, 0]} />
            <Bar dataKey="bookings" fill="#88c4b8" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </SectionCard>
    </section>
  );
}
