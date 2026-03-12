import { FileText } from "lucide-react";

export function SummaryCard({ startDate, endDate, totalUploads }) {
  return (
    <section className="rounded-xl border border-white/20 bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] p-5 shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white/20 p-2.5">
            <FileText className="h-5 w-5 text-white sm:h-6 sm:w-6" />
          </div>
          <div>
            <p className="text-xs text-white/80 sm:text-sm">Total Prescriptions Uploaded</p>
            <p className="text-xs text-white/60">{startDate} to {endDate}</p>
          </div>
        </div>
        <p className="text-3xl font-bold text-white sm:text-4xl">{totalUploads}</p>
      </div>
    </section>
  );
}
