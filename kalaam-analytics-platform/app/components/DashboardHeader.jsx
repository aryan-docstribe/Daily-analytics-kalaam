import { useEffect, useRef, useState } from "react";
import { Building2, Calendar, Check, ChevronDown, RefreshCw, Users } from "lucide-react";

function FancySelect({ icon: Icon, value, options, onChange, placeholder, minWidth = "min-w-[150px]" }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const selected = options.find((item) => item.id === value);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={wrapperRef} className={`relative ${minWidth}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`group flex w-full items-center gap-2 rounded-xl border bg-gradient-to-b from-white to-slate-50 px-3 py-2.5 text-left shadow-sm transition ${
          open ? "border-teal-300 ring-2 ring-teal-100" : "border-slate-200/90 hover:border-slate-300"
        }`}
      >
        <Icon className="h-4 w-4 text-[#0f3f69]" />
        <span className="truncate pr-5 text-sm font-semibold text-[#0f3f69]">{selected?.name ?? placeholder}</span>
        <span className="pointer-events-none absolute right-2.5 rounded-md bg-slate-100 p-1 text-[#2f5680] transition group-hover:bg-slate-200">
          <ChevronDown className={`h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open ? (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_38px_rgba(15,23,42,0.14)]">
          <ul className="max-h-64 overflow-y-auto py-1">
            {options.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2.5 text-sm transition ${
                    option.id === value ? "bg-teal-50 font-semibold text-teal-700" : "text-[#234467] hover:bg-slate-50"
                  }`}
                >
                  <span>{option.name}</span>
                  {option.id === value ? <Check className="h-4 w-4" /> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function DashboardHeader({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  selectedClientId,
  setSelectedClientId,
  centerId,
  setCenterId,
  clients,
  availableCenters,
}) {
  return (
    <header className="sticky top-0 z-50 rounded-2xl border border-slate-200/70 bg-white/85 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.09)] backdrop-blur-xl sm:p-5">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#103A6D] sm:text-2xl">All Clients Analysis Report</h1>
          <p className="mt-1 text-xs font-medium text-[#4e6a8c] sm:text-sm">Unified dashboard for outreach, conversion, and daily team performance</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50 px-3 py-2.5 shadow-sm transition hover:border-slate-300 focus-within:border-teal-300 focus-within:ring-2 focus-within:ring-teal-100">
            <Calendar className="h-4 w-4 text-[#103A6D]" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-md bg-transparent px-1 text-sm font-semibold text-[#103A6D] outline-none"
            />
            <span className="text-sm text-[#103A6D]/50">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-md bg-transparent px-1 text-sm font-semibold text-[#103A6D] outline-none"
            />
          </div>

          <FancySelect
            icon={Users}
            value={selectedClientId}
            options={clients}
            placeholder="Select Client"
            onChange={(id) => {
              setSelectedClientId(id);
              setCenterId("all");
            }}
            minWidth="min-w-[170px]"
          />

          <FancySelect
            icon={Building2}
            value={centerId}
            options={availableCenters}
            placeholder="Select Center"
            onChange={setCenterId}
            minWidth="min-w-[170px]"
          />

          <button className="rounded-xl bg-gradient-to-r from-[#103A6D] to-[#1b5c9f] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(16,58,109,0.25)] transition hover:brightness-110">
            Apply
          </button>
          <button className="rounded-xl border border-slate-200 bg-white p-2.5 text-[#103A6D] shadow-sm transition hover:bg-slate-50">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
