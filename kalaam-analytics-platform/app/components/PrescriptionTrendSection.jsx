import { Activity, Download } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function PrescriptionTrendSection({ trendData }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white/90 p-4 shadow-lg">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-[#12467a] p-2 text-white shadow">
          <Activity className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-bold text-[#103A6D] sm:text-xl">Prescription Upload Trend</h2>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex justify-end">
          <button className="inline-flex items-center gap-2 rounded-xl bg-[#103A6D] px-4 py-2 text-sm font-semibold text-white">
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} margin={{ top: 16, right: 10, left: 8, bottom: 6 }} barCategoryGap={20}>
              <defs>
                <linearGradient id="uploadBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#153f74" />
                  <stop offset="100%" stopColor="#79b6df" />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#d4deea" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#244b7a", fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 340]} ticks={[0, 85, 170, 255, 340]} tick={{ fontSize: 12, fill: "#244b7a" }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "rgba(16,58,109,0.06)" }} />
              <Bar dataKey="value" fill="url(#uploadBarGradient)" radius={[10, 10, 0, 0]}>
                <LabelList dataKey="value" position="top" fill="#103A6D" fontSize={13} fontWeight={700} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
