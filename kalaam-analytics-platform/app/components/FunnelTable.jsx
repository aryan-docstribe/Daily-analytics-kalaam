import { TrendingUp } from "lucide-react";

export function FunnelTable({ title, rows }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-lg">
      <h2 className="flex items-center gap-2 bg-[#103A6D] px-4 py-3 text-lg font-bold text-white sm:text-xl">
        <TrendingUp className="h-5 w-5" />
        {title}
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100 text-left text-[#103A6D]">
            <tr>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Count</th>
              <th className="px-4 py-3 text-right">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-t border-slate-200/80 text-[#234467]">
                <td className="px-4 py-3 font-medium">{row[0]}</td>
                <td className="px-4 py-3 text-right">{row[1]}</td>
                <td className="px-4 py-3 text-right">{row[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
