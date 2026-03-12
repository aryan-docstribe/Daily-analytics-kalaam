import { Activity, Baby, Hotel, Pill, TestTube, UserCheck, Users } from "lucide-react";

const iconMap = { Activity, Baby, Hotel, Pill, TestTube, UserCheck, Users };

export function ActionablesGrid({ actionables }) {
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
      {actionables.map((item) => {
        const Icon = iconMap[item.icon];
        return (
          <article
            key={item.key}
            className="group rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-[0_10px_20px_rgba(15,23,42,0.07)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(15,23,42,0.12)]"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-2.5 ring-1 ring-blue-100">
                {Icon ? <Icon className="h-4 w-4 text-[#103A6D]" /> : null}
              </div>
              <span className="rounded-full bg-gradient-to-r from-[#103A6D] to-[#1a5a9d] px-3 py-1 text-sm font-bold text-white">{item.count}</span>
            </div>
            <p className="text-xs font-semibold leading-snug text-[#153d68] sm:text-sm">{item.key}</p>
          </article>
        );
      })}
    </section>
  );
}
