import { Download } from "lucide-react";

function AnalyticsTable({ title, nameKey, rows, total }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <div className="bg-slate-50 px-5 py-3 text-xl font-semibold text-[#103A6D]">{title}</div>
      <div className="max-h-[420px] overflow-y-auto">
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 z-10 border-y border-[#0f2c43] bg-[#155f82] text-white">
            <tr>
              <th className="px-5 py-2.5 text-left text-sm sm:text-base">{nameKey}</th>
              <th className="px-5 py-2.5 text-right text-sm sm:text-base">Count</th>
              <th className="px-5 py-2.5 text-right text-sm sm:text-base">Distribution</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={row[nameKey]} className={`border-t border-slate-200 text-[#1f2937] ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"}`}>
                <td className="px-5 py-2.5 text-base sm:text-lg font-medium">{row[nameKey]}</td>
                <td className="px-5 py-2.5 text-right text-base sm:text-lg font-semibold">{row.count}</td>
                <td className="px-5 py-2.5 text-right text-base sm:text-lg font-semibold">{Math.round((row.count / total) * 100)}%</td>
              </tr>
            ))}
            <tr className="border-t border-slate-200 bg-[#184f6a] text-white">
              <td className="px-5 py-2.5 text-base sm:text-lg font-bold">Grand Total</td>
              <td className="px-5 py-2.5 text-right text-base sm:text-lg font-bold">{total}</td>
              <td className="px-5 py-2.5 text-right text-base sm:text-lg font-bold">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PrescriptionUploadAnalyticsSection({ sortedUploaderRows, sortedDepartmentRows, uploaderTotal, departmentTotal }) {
  const uploaderRows = sortedUploaderRows.map((r) => ({ ...r, Uploader: r.name }));
  const departmentRows = sortedDepartmentRows.map((r) => ({ ...r, Department: r.department }));

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-lg">
      <h2 className="bg-[#103A6D] px-4 py-3 text-lg font-bold text-white sm:text-xl">Prescription Upload Analytics</h2>
      <div className="flex justify-end border-b border-slate-200 px-4 py-3">
        <button className="inline-flex items-center gap-2 rounded-xl bg-[#103A6D] px-4 py-2 text-sm font-semibold text-white">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>
      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <AnalyticsTable title="Uploader Analytics" nameKey="Uploader" rows={uploaderRows} total={uploaderTotal} />
        <AnalyticsTable title="Department Analytics" nameKey="Department" rows={departmentRows} total={departmentTotal} />
      </div>
    </section>
  );
}
