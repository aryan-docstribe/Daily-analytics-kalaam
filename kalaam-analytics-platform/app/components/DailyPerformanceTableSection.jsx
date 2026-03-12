import { CalendarCheck2, ChevronDown, ChevronUp, Hospital, LineChart as LineChartIcon } from "lucide-react";

const rows = [
  { client: "Clearmedi", uploads: 0, outreach: "94/66", opd: [76, 66], ipd: [5, 0], obs: [5, 4], visits: [5, 4], bookings: [10, 0] },
  { client: "Max", uploads: 313, outreach: "278/98", opd: [278, 63], ipd: [7, 35], obs: [7, 0], visits: [7, 0], bookings: [9, 0] },
  { client: "Yashoda (Level-2)", uploads: 97, outreach: "97/96", opd: [97, 96], ipd: [3, 0], obs: [3, 0], visits: [0, 0], bookings: [0, 0] },
  { client: "Parmanand", uploads: 314, outreach: "129/44", opd: [139, 34], ipd: [29, 6], obs: [7, 0], visits: [10, 0], bookings: [10, 0] },
  { client: "Kalinga", uploads: 151, outreach: "44/16", opd: [29, 93], ipd: [26, 9], obs: [2, 0], visits: [1, 0], bookings: [5, 0] },
  { client: "Motherhood (Banglore)", uploads: 102, outreach: "86/6", opd: [42, 12], ipd: [41, 5], obs: [3, 0], visits: [1, 0], bookings: [5, 0] },
];

function StatPair({ values, tone = "blue" }) {
  const colors = {
    blue: "from-blue-500 to-blue-600 text-white",
    cyan: "from-cyan-500 to-cyan-600 text-white",
    mint: "from-teal-500 to-teal-600 text-white",
    pale: "bg-slate-200 text-slate-700",
    sand: "bg-amber-100 text-amber-800",
  };

  const firstTone = tone === "pale" || tone === "sand" ? colors[tone] : colors[tone];
  const secondTone = tone === "blue" ? "bg-blue-100 text-blue-800" : tone === "cyan" ? "bg-cyan-100 text-cyan-800" : tone === "mint" ? "bg-teal-100 text-teal-800" : colors[tone];

  return (
    <span className="inline-flex overflow-hidden rounded-md border border-slate-200 text-xs font-bold sm:text-sm">
      <span className={`px-2 py-0.5 ${firstTone}`}>{values[0] || values[0] === 0 ? values[0] : "-"}</span>
      <span className={`px-2 py-0.5 ${secondTone}`}>{values[1] ? values[1] : values[1] === 0 ? "-" : "-"}</span>
    </span>
  );
}

export function DailyPerformanceTableSection({ endDate }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_28px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between bg-gradient-to-r from-[#1f4f92] via-[#2b67b2] to-[#3277c3] px-4 py-3 text-white sm:px-5">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-white/15 p-2 ring-1 ring-white/25">
            <CalendarCheck2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-bold sm:text-2xl">All Clients Daily Performance</h2>
            <p className="text-xs text-white/85 sm:text-sm">Today - {endDate}</p>
          </div>
        </div>
        <button className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold transition hover:bg-white/20 sm:text-sm">
          View Trends
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="overflow-x-auto p-2 sm:p-3">
        <table className="min-w-full overflow-hidden rounded-xl border border-slate-200 text-sm">
          <thead className="bg-slate-100 text-[#163f70]">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-bold sm:text-sm">Client</th>
              <th className="px-3 py-2 text-right text-xs font-medium sm:text-sm">Uploads</th>
              <th className="px-3 py-2 text-right text-xs font-semibold sm:text-sm">Outreach</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm"><span className="rounded-md bg-blue-100 px-2 py-1">OPD Outreach</span></th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm"><span className="rounded-md bg-teal-100 px-2 py-1">IPD Outreach</span></th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm"><span className="rounded-md bg-sky-100 px-2 py-1">Obs Outreach</span></th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm"><span className="rounded-md bg-amber-100 px-2 py-1">Visits</span></th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm"><span className="rounded-md bg-yellow-100 px-2 py-1">Bookings</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.client} className="border-t border-slate-200 text-[#1f3654] odd:bg-white even:bg-slate-50/50">
                <td className="whitespace-nowrap px-3 py-2 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Hospital className="h-4 w-4 text-[#295f9a]" />
                    {row.client}
                  </span>
                </td>
                <td className="px-3 py-2 text-right font-semibold">{row.uploads}</td>
                <td className="px-3 py-2 text-right text-lg font-bold tracking-tight">{row.outreach}</td>
                <td className="px-3 py-2 text-center"><StatPair values={row.opd} tone="cyan" /></td>
                <td className="px-3 py-2 text-center"><StatPair values={row.ipd} tone="mint" /></td>
                <td className="px-3 py-2 text-center"><StatPair values={row.obs} tone="pale" /></td>
                <td className="px-3 py-2 text-center"><StatPair values={row.visits} tone="sand" /></td>
                <td className="px-3 py-2 text-center">
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-800">
                    {row.bookings[0] || "-"}
                    {row.bookings[0] ? <ChevronUp className="h-3 w-3" /> : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
