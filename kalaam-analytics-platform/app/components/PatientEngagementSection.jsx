export function PatientEngagementSection() {
  const outreachStats = [
    { label: "Unique Outreached", value: 611 },
    { label: "Unique Educated", value: 418 },
    { label: "Admissions Completed", value: 85 },
    { label: "Follow-up in Queue", value: 104 },
  ];

  const teamNotes = [
    "Doctor report dependency observed in 17 cases.",
    "Insurance/cost support requested in 22 cases.",
    "Second opinion requested in 12 cases.",
  ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_12px_35px_rgba(15,23,42,0.08)] sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-[#103A6D] sm:text-xl">Patient Engagement Performance</h2>
        <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-700">
          Daily Snapshot
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-sky-50 to-white p-4">
          <p className="mb-3 text-sm font-semibold text-[#103A6D]">Outreach Report</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {outreachStats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-blue-100 bg-white/90 p-3 shadow-sm">
                <p className="text-xs font-medium text-[#4a6b8e]">{stat.label}</p>
                <p className="mt-1 text-xl font-bold text-[#103A6D]">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-indigo-50 to-white p-4">
          <p className="mb-3 text-sm font-semibold text-[#103A6D]">Daily Team Notes</p>
          <div className="space-y-2.5 text-sm text-[#315378]">
            {teamNotes.map((note) => (
              <div key={note} className="flex items-start gap-2 rounded-lg border border-indigo-100/80 bg-white/90 p-2.5 shadow-sm">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                <p>{note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
