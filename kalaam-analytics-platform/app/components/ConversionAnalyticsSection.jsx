import { CheckCircle2, FileDown, Users, XCircle } from "lucide-react";

export function ConversionAnalyticsSection({ rows }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 className="text-lg font-bold text-[#103A6D]">Conversion Analytics</h2>
        <div className="flex items-center gap-6 text-[#103A6D]">
          <button className="inline-flex items-center gap-2 text-sm font-medium">
            <FileDown className="h-4 w-4" />
            Download Report
          </button>
          <button className="inline-flex items-center gap-2 text-sm font-medium">
            <Users className="h-4 w-4" />
            View All Patients
          </button>
        </div>
      </div>
      <div className="overflow-x-auto px-4 pb-2">
        <table className="min-w-full text-sm">
          <thead className="border-b border-slate-200 text-left text-[#4b6a91]">
            <tr>
              <th className="px-3 py-2 text-xs sm:text-sm">Category</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Total Count</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Converted</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Booking</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Follow-up</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Lost</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Pending</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Conv. Rate</th>
              <th className="px-3 py-2 text-center text-xs sm:text-sm">Lost Rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.category} className="border-b border-slate-100 text-[#103A6D]">
                <td className="px-3 py-3 text-lg font-semibold">{row.category}</td>
                <td className="px-3 py-3 text-center text-lg">{row.total}</td>
                <td className="px-3 py-3 text-center text-lg text-[#16a34a]">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    {row.converted}
                  </span>
                </td>
                <td className="px-3 py-3 text-center text-lg text-[#2563eb]">{row.booking}</td>
                <td className="px-3 py-3 text-center text-lg text-[#ea580c]">{row.followUp}</td>
                <td className="px-3 py-3 text-center text-lg text-[#ef4444]">
                  <span className="inline-flex items-center gap-2">
                    <XCircle className="h-4 w-4" />
                    {row.lost}
                  </span>
                </td>
                <td className="px-3 py-3 text-center text-lg">{row.pending}</td>
                <td className="px-3 py-3 text-center">
                  <span className={`inline-flex rounded-full px-3 py-1 text-sm font-bold text-white ${row.convRate === "67%" ? "bg-emerald-400" : row.convRate === "70%" ? "bg-emerald-500" : row.convRate === "75%" ? "bg-emerald-600" : "bg-emerald-700"}`}>
                    {row.convRate}
                  </span>
                </td>
                <td className="px-3 py-3 text-center">
                  <span className="inline-flex rounded-full bg-rose-300 px-3 py-1 text-sm font-bold text-white">{row.lostRate}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
