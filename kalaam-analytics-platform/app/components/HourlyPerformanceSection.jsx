import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function HourlyPerformanceSection({ hourlyPerformance }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white/90 p-4 shadow-lg">
      <h2 className="mb-3 text-lg font-bold text-[#103A6D] sm:text-xl">Hourly / Daily Performance</h2>
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={hourlyPerformance} margin={{ top: 20, right: 24, left: 8, bottom: 12 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbe4f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#374151", fontWeight: 600 }} />
            <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: "#374151" }} label={{ value: "Count", angle: -90, position: "insideLeft", style: { fill: "#374151", fontWeight: 700 } }} />
            <Tooltip />
            <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: "12px" }} />
            <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#3B5BDB" strokeWidth={3} dot={{ r: 5, fill: "#fff", stroke: "#3B5BDB", strokeWidth: 3 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="educated" name="Educated" stroke="#10B981" strokeWidth={3} dot={{ r: 5, fill: "#fff", stroke: "#10B981", strokeWidth: 3 }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="outreached" name="Outreached" stroke="#EF4444" strokeWidth={3} dot={{ r: 5, fill: "#fff", stroke: "#EF4444", strokeWidth: 3 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-center text-lg font-semibold text-[#374151]">Time Slots</p>
    </section>
  );
}
