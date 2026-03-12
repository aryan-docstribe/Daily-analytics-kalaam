"use client";

import { useMemo, useState } from "react";
import { ActionablesGrid } from "./components/ActionablesGrid";
import { ConversionAnalyticsSection } from "./components/ConversionAnalyticsSection";
import { DailyPerformanceTableSection } from "./components/DailyPerformanceTableSection";
import { DashboardHeader } from "./components/DashboardHeader";
import { FunnelTable } from "./components/FunnelTable";
import { HourlyPerformanceSection } from "./components/HourlyPerformanceSection";
import { PatientEngagementSection } from "./components/PatientEngagementSection";
import { PrescriptionTrendSection } from "./components/PrescriptionTrendSection";
import { PrescriptionUploadAnalyticsSection } from "./components/PrescriptionUploadAnalyticsSection";
import { SummaryCard } from "./components/SummaryCard";
import { TopTrendsSection } from "./components/TopTrendsSection";
import {
  actionables,
  centersByClient,
  clients,
  conversionRows,
  departmentAnalyticsRows,
  hourlyPerformance,
  ipRows,
  obsRows,
  trendData,
  uploaderAnalyticsRows,
} from "./data/dashboardData";

export default function Home() {
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedClientId, setSelectedClientId] = useState("all");
  const [centerId, setCenterId] = useState("all");

  const availableCenters = useMemo(() => centersByClient[selectedClientId] ?? centersByClient.all, [selectedClientId]);
  const totalUploads = useMemo(() => trendData.reduce((sum, i) => sum + i.value, 0), []);
  const sortedUploaderRows = useMemo(() => [...uploaderAnalyticsRows].sort((a, b) => b.count - a.count), []);
  const sortedDepartmentRows = useMemo(() => [...departmentAnalyticsRows].sort((a, b) => b.count - a.count), []);
  const uploaderTotal = useMemo(() => sortedUploaderRows.reduce((sum, row) => sum + row.count, 0), [sortedUploaderRows]);
  const departmentTotal = useMemo(() => sortedDepartmentRows.reduce((sum, row) => sum + row.count, 0), [sortedDepartmentRows]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_#eff6ff_0%,_#f8fafc_40%,_#eef2ff_100%)]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-52 -top-44 h-[30rem] w-[30rem] rounded-full bg-cyan-200/35 blur-2xl" />
        <div className="absolute -bottom-56 -left-44 h-[32rem] w-[32rem] rounded-full bg-blue-300/30 blur-2xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,_rgba(255,255,255,0.55),rgba(248,250,252,0.75))]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1920px] p-4 sm:p-6 md:p-8">
        <div className="rounded-3xl border border-white/70 bg-white/70 p-3 shadow-[0_16px_42px_rgba(15,23,42,0.08)] backdrop-blur-md sm:p-4 md:p-5">
          <DashboardHeader
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
            selectedClientId={selectedClientId}
            setSelectedClientId={setSelectedClientId}
            centerId={centerId}
            setCenterId={setCenterId}
            clients={clients}
            availableCenters={availableCenters}
          />

          <main className="mt-5 pb-4 md:pb-6">
            <section className="space-y-5 md:space-y-6">
              <DailyPerformanceTableSection endDate={endDate} />
              <TopTrendsSection />
            </section>

            <section className="mt-5 space-y-5 md:mt-6 md:space-y-6">
              <SummaryCard startDate={startDate} endDate={endDate} totalUploads={totalUploads} />
              <ActionablesGrid actionables={actionables} />
              <PrescriptionTrendSection trendData={trendData} />
              <ConversionAnalyticsSection rows={conversionRows} />
              <FunnelTable title="IP Opportunities" rows={ipRows} />
              <FunnelTable title="Obstetrics Opportunities" rows={obsRows} />
              <PrescriptionUploadAnalyticsSection
                sortedUploaderRows={sortedUploaderRows}
                sortedDepartmentRows={sortedDepartmentRows}
                uploaderTotal={uploaderTotal}
                departmentTotal={departmentTotal}
              />
              <PatientEngagementSection />
              <HourlyPerformanceSection hourlyPerformance={hourlyPerformance} />
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
