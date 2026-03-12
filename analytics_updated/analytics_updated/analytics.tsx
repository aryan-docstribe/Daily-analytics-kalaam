import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, RefreshCw, BarChart3, Hotel, Activity, TestTube, UserCheck, Users, Pill, Baby, Building2 } from 'lucide-react';
import { PrescriptionsUploadedCard } from './components/PrescriptionsUploadedCard';
import { ActionableCard } from './components/ActionableCard';
import { ConversionAnalytics } from './components/ConversionAnalytics';
import { IPOpportunities } from './components/IPOpportunities';
import { ObstetricsOpportunities } from './components/ObstetricsOpportunities';
import { PrescriptionUploadTrend } from './components/PrescriptionUploadTrend';
import { useAnalyticsOverview, useIPAdmissionFunnel, useObstetricsFunnel, usePrescriptionAnalytics } from '@/lib/hooks/useAnalyticsV2';
import { useAuth } from '@/lib/context/auth-context';
import type { ConversionCategory, TaskFunnelItem } from '@/lib/types/analytics-v2.types';

export default function Analytics() {
  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  const { user } = useAuth();
  const centers = user?.centers ?? [];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedUnit, setSelectedUnit] = useState('all');
  const [selectedCenterId, setSelectedCenterId] = useState('');
  const [appliedStartDate, setAppliedStartDate] = useState(today);
  const [appliedEndDate, setAppliedEndDate] = useState(today);
  const [appliedCenterId, setAppliedCenterId] = useState('');
  const [prescriptionGroupBy, setPrescriptionGroupBy] = useState<'date' | 'uploader'>('date');

  const { data: overviewData, isLoading: isOverviewLoading, refetch: refetchOverview } = useAnalyticsOverview({
    startDate: appliedStartDate,
    endDate: appliedEndDate,
    centerId: appliedCenterId || undefined,
  });

  const { data: ipFunnelData, isLoading: isIPFunnelLoading, refetch: refetchIPFunnel } = useIPAdmissionFunnel({
    startDate: appliedStartDate,
    endDate: appliedEndDate,
    centerId: appliedCenterId || undefined,
  });

  const { data: obstetricsFunnelData, isLoading: isObstetricsFunnelLoading, refetch: refetchObstetricsFunnel } = useObstetricsFunnel({
    startDate: appliedStartDate,
    endDate: appliedEndDate,
    centerId: appliedCenterId || undefined,
  });

  // Calculate prescription analytics parameters dynamically
  const prescriptionParams = useMemo(() => {
    if (prescriptionGroupBy === 'uploader') {
      return {
        startDate: appliedStartDate,
        endDate: appliedEndDate,
        groupBy: 'uploader',
        granularity: 'daily',
      };
    }

    const start = new Date(appliedStartDate);
    const end = new Date(appliedEndDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let derivedStartDate = appliedStartDate;
    let computedGroupBy = 'date';
    let computedGranularity = 'daily';

    // Rule: Show at least 1 week of trend if range is small
    if (diffDays < 7) {
      const newStart = new Date(end);
      newStart.setDate(end.getDate() - 6);
      derivedStartDate = newStart.toISOString().split('T')[0];
    }

    // Re-calculate effective difference for granularity
    const effectiveStart = new Date(derivedStartDate);
    const effectiveDiffDays = Math.ceil(Math.abs(end.getTime() - effectiveStart.getTime()) / (1000 * 60 * 60 * 24));

    /* 
       Commented out dynamic granularity logic as per request.
       Defaulting group_by to 'date' and granularity to 'daily' always for now.
    
    // Rule: Granularity based on duration
    if (effectiveDiffDays > 30) {
        computedGroupBy = 'month';
        computedGranularity = 'monthly';
    } else if (effectiveDiffDays > 14) {
        computedGroupBy = 'week';
        computedGranularity = 'weekly';
    }
    */

    return {
      startDate: derivedStartDate,
      endDate: appliedEndDate,
      groupBy: computedGroupBy,
      granularity: computedGranularity
    };
  }, [appliedStartDate, appliedEndDate, prescriptionGroupBy]);

  const { data: prescriptionData, isLoading: isPrescriptionLoading, refetch: refetchPrescription } = usePrescriptionAnalytics({
    start_date: prescriptionParams.startDate,
    end_date: prescriptionParams.endDate,
    group_by: prescriptionParams.groupBy as any,
    granularity: prescriptionParams.granularity as any,
    centerId: appliedCenterId || undefined,
  });

  const handleRefresh = () => {
    refetchOverview();
    refetchIPFunnel();
    refetchObstetricsFunnel();
    refetchPrescription();
  };

  const handleApplyDateFilter = () => {
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
    setAppliedCenterId(selectedCenterId);
  };

  const formattedDateRange = useMemo(() => {
    const start = new Date(appliedStartDate);
    const end = new Date(appliedEndDate);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }, [appliedStartDate, appliedEndDate]);

  const isahhClient = process.env.NEXT_PUBLIC_CLIENT === 'ahh';
  const ipAdmissionSubItems = useMemo(() => {
    const fallback = [
      { label: 'Surgical', count: 0 },
      { label: 'Medical care', count: 0 },
      { label: 'Delivery', count: 0 },
      { label: 'Others', count: 0 },
    ];

    const overviewItem = overviewData?.data.task_funnel?.find((item) => item.task_type === 'ip_admission');
    const overviewBreakdown = overviewItem?.admission_type_breakdown;

    if (Array.isArray(overviewBreakdown) && overviewBreakdown.length > 0) {
      const findCount = (bucket: string) =>
        overviewBreakdown.find((item: any) => item.admission_type_bucket === bucket)?.total_opportunities ?? 0;
      const othersCount = findCount('daycare') + findCount('other') + findCount('others');
      return [
        { label: 'Surgical', count: findCount('surgical') },
        { label: 'Medical care', count: findCount('medical') },
        { label: 'Delivery', count: findCount('delivery') },
        { label: 'Others', count: othersCount },
      ];
    }

    if (!ipFunnelData?.data) return fallback;

    const maybeBreakup = (ipFunnelData.data as any).admission_type_breakup;
    if (maybeBreakup) {
      const othersCount = (maybeBreakup.daycare?.total_opportunities ?? 0) + (maybeBreakup.others?.total_opportunities ?? 0);
      return [
        { label: 'Surgical', count: maybeBreakup.surgical?.total_opportunities ?? 0 },
        { label: 'Medical care', count: maybeBreakup.medical?.total_opportunities ?? 0 },
        { label: 'Delivery', count: maybeBreakup.delivery?.total_opportunities ?? 0 },
        { label: 'Others', count: othersCount },
      ];
    }

    if (Array.isArray(ipFunnelData.data)) {
      const findCount = (bucket: string) =>
        (ipFunnelData.data as any).find((item: any) => item.admission_type_bucket === bucket)?.total_opportunities ?? 0;
      const othersCount = findCount('daycare') + findCount('other');
      return [
        { label: 'Surgical', count: findCount('surgical') },
        { label: 'Medical Care', count: findCount('medical') },
        { label: 'Delivery', count: findCount('delivery') },
        { label: 'Others', count: othersCount },
      ];
    }

    return fallback;
  }, [overviewData, ipFunnelData]);

  const departmentSubItems = useMemo(() => {
    return [
      { label: 'Gynaec', count: 0 },
      { label: isahhClient ? 'Pediatrics' : 'OPD', count: 0 },
    ];
  }, [isahhClient]);

  const obstetricsSubItems = useMemo(() => {
    const fallback = [
      { label: 'T1', count: 0 },
      { label: 'T2', count: 0 },
      { label: 'T3', count: 0 },
      { label: 'Other', count: 0 },
    ];

    const overviewItem = overviewData?.data.task_funnel?.find((item) => item.task_type === 'obstetrics');
    const breakdown = overviewItem?.trimester_breakdown;
    if (!Array.isArray(breakdown) || breakdown.length === 0) return fallback;

    const findCount = (bucket: string) =>
      breakdown.find((item: any) => (item.trimester_bucket ?? '').toLowerCase() === bucket.toLowerCase())?.total_opportunities ?? 0;

    return [
      { label: 'T1', count: findCount('t1') },
      { label: 'T2', count: findCount('t2') },
      { label: 'T3', count: findCount('t3') },
      { label: 'Other', count: findCount('other') + findCount('others') },
    ];
  }, [overviewData]);

  const conversionAnalyticsByType = useMemo(() => {
    const empty: Record<'total' | 'gynae' | 'obs' | 'pediatric', ConversionCategory[]> = {
      total: [],
      gynae: [],
      obs: [],
      pediatric: [],
    };

    const breakdown = overviewData?.data.breakdown_by_type;
    if (!Array.isArray(breakdown) || breakdown.length === 0) return empty;

    const taskTypeMeta = [
      { key: 'ip_admission', label: 'IPD Admission' },
      { key: 'obstetrics', label: 'Obstetrics' },
      { key: 'radiology_test', label: 'Radiology' },
      { key: 'lab_test', label: 'Labs' },
      { key: 'follow_up', label: 'Follow-ups' },
      { key: 'referral', label: 'Referrals' },
      { key: 'medication', label: 'Medication' },
    ];

    const buildConversionRows = (taskFunnel?: TaskFunnelItem[]) =>
      taskTypeMeta.map(({ key, label }) => {
        const item = taskFunnel?.find((entry) => entry.task_type === key);
        return {
          category: label,
          total_count: item?.total_count ?? 0,
          connected: item?.connected ?? 0,
          not_connected: item?.not_connected ?? 0,
          converted: item?.converted ?? 0,
          booking: item?.booking ?? 0,
          follow_up: item?.follow_up ?? 0,
          lost: item?.lost ?? 0,
          pending: item?.pending ?? 0,
          conversion_rate: item?.conversion_rate ?? 0,
          lost_rate: item?.lost_rate ?? 0,
        };
      });

    const taskFunnelsByType = breakdown.reduce((acc, item) => {
      const patientType = (item.patient_type ?? '').toLowerCase();
      if (patientType && Array.isArray(item.task_funnel)) {
        acc[patientType] = item.task_funnel;
      }
      return acc;
    }, {} as Record<string, TaskFunnelItem[]>);

    const aggregatedTotals = new Map<string, {
      task_type: string;
      total_count: number;
      pending: number;
      not_connected: number;
      converted: number;
      booking: number;
      follow_up: number;
      lost: number;
      attempted: number;
      connected: number;
    }>();

    breakdown.forEach((item) => {
      item.task_funnel?.forEach((task) => {
        const current = aggregatedTotals.get(task.task_type) ?? {
          task_type: task.task_type,
          total_count: 0,
          pending: 0,
          not_connected: 0,
          converted: 0,
          booking: 0,
          follow_up: 0,
          lost: 0,
          attempted: 0,
          connected: 0,
        };

        current.total_count += task.total_count ?? 0;
        current.pending += task.pending ?? 0;
        current.not_connected += task.not_connected ?? 0;
        current.converted += task.converted ?? 0;
        current.booking += task.booking ?? 0;
        current.follow_up += task.follow_up ?? 0;
        current.lost += task.lost ?? 0;
        current.attempted += task.attempted ?? 0;
        current.connected += task.connected ?? 0;

        aggregatedTotals.set(task.task_type, current);
      });
    });

    const totalTaskFunnel: TaskFunnelItem[] = Array.from(aggregatedTotals.values()).map((task) => ({
      ...task,
      conversion_rate: task.connected > 0 ? Math.round((task.converted / task.connected) * 100) : 0,
      lost_rate: task.connected > 0 ? Math.round((task.lost / task.connected) * 100) : 0,
      admission_type_breakdown: null,
      trimester_breakdown: null,
    }));

    return {
      total: buildConversionRows(totalTaskFunnel),
      gynae: buildConversionRows(taskFunnelsByType['gynae']),
      obs: buildConversionRows(taskFunnelsByType['obs']),
      pediatric: buildConversionRows(taskFunnelsByType['pediatric']),
    };
  }, [overviewData]);

  // Extract actionables counts from task_funnel
  const actionables = useMemo(() => {
    if (!overviewData?.data.task_funnel) return {
      ipd_admission: 0,
      obstetrics: 0,
      radiology: 0,
      labs: 0,
      followups: 0,
      referrals: 0,
      pharmacy: 0,
    };

    const taskMap = overviewData.data.task_funnel.reduce((acc, item) => {
      acc[item.task_type] = item.total_count;
      return acc;
    }, {} as Record<string, number>);

    return {
      ipd_admission: taskMap['ip_admission'] || 0,
      obstetrics: taskMap['obstetrics'] || 0,
      radiology: taskMap['radiology_test'] || 0,
      labs: taskMap['lab_test'] || 0,
      followups: taskMap['follow_up'] || 0,
      referrals: taskMap['referral'] || 0,
      pharmacy: taskMap['medication'] || 0,
    };
  }, [overviewData]);

  return (
    <div className="h-[calc(100vh-4rem)] md:h-[calc(100vh-56px)] flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-40 -right-40 w-96 h-96 bg-[#103A6D] rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-[#1a5a9d] rounded-full blur-3xl"
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col h-full min-h-0">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/60 backdrop-blur-2xl border-b border-gray-200/50 shrink-0 z-50 sticky top-0"
        >
          <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 md:px-8 py-3 sm:py-4">
            <div className="flex flex-col gap-3 sm:gap-4">
              {/* Top Row: Title and Date Range */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
                <div>
                  <h1 className="text-lg sm:text-2xl font-bold text-[#103A6D]">
                    Analytics Dashboard
                  </h1>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
                  {/* Date Range Filter */}
                  <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg shadow-sm">
                    <Calendar className="size-3.5 sm:size-4 text-[#103A6D]" />
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none w-[90px] sm:w-[110px]"
                    />
                    <span className="text-[#103A6D]/50 text-xs sm:text-sm">to</span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none w-[90px] sm:w-[110px]"
                    />
                  </div>

                  {/* Center Filter */}
                  {centers.length > 0 && (
                    <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg shadow-sm">
                      <Building2 className="size-3.5 sm:size-4 text-[#103A6D] shrink-0" />
                      <select
                        value={selectedCenterId}
                        onChange={(e) => setSelectedCenterId(e.target.value)}
                        className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none max-w-[120px] sm:max-w-40"
                      >
                        <option value="">All Centers</option>
                        {centers.map((center) => (
                          <option key={center.id} value={center.id}>
                            {center.name.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Apply Button */}
                  <button
                    onClick={handleApplyDateFilter}
                    className="px-3 sm:px-4 py-1.5 bg-[#103A6D] text-white text-xs sm:text-sm rounded-lg shadow-md hover:shadow-lg hover:bg-[#103A6D]/90 transition-all"
                  >
                    Apply
                  </button>

                  {/* Refresh Button */}
                  <motion.button
                    whileHover={{ scale: 1.05, rotate: 180 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRefresh}
                    className="p-1.5 sm:p-2 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg sm:rounded-xl shadow-sm hover:shadow-md transition-all"
                  >
                    <RefreshCw className="size-4 sm:size-5 text-[#103A6D]" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Content */}
        <main className="flex-1 min-h-0 overflow-y-auto w-full max-w-[1920px] mx-auto px-4 sm:px-6 md:px-8 py-2 sm:py-2">
          <div className="space-y-4 sm:space-y-8">
            {/* Overview Section - encompasses stats and chart */}
            <div className="space-y-4 sm:space-y-6">
              {/* Section Header */}

              <div className="flex items-center gap-2 sm:gap-2.5">

                {/* <div className="p-1.5 sm:p-2 bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] rounded-lg shadow-md">
                  <BarChart3 className="size-4 sm:size-5 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-[#103A6D]">Overview</h2> */}
              </div>

              {/* 1. Prescriptions Uploaded */}
              <PrescriptionsUploadedCard
                total={overviewData?.data.prescription_upload.total_prescriptions ?? 0}
                opd={overviewData?.data.prescription_upload.other_opd_prescriptions ?? 0}
                gynae={overviewData?.data.prescription_upload.gynaecology_opd_prescriptions ?? 0}
                growthRate={0}
                dateRange={formattedDateRange}
                isLoading={isOverviewLoading}
              />

              {/* 2. Actionables Generated */}
              <div>
                {/* <h3 className="text-sm sm:text-base font-semibold text-[#103A6D] mb-3 sm:mb-4">Actionables Generated</h3> */}
                <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2 sm:gap-3">
                  {isOverviewLoading ? (
                    Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-white/80 backdrop-blur-xl rounded-xl p-4 sm:p-4 h-full border border-gray-200/50 shadow-lg animate-pulse"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className="p-2 bg-gray-200 rounded-lg w-9 h-9" />
                            <div className="h-4 w-20 bg-gray-200 rounded hidden sm:block" />
                          </div>
                          <div className="h-6 w-10 bg-gray-200 rounded-full" />
                        </div>
                        <div className="mt-3 h-3 w-24 bg-gray-200 rounded sm:hidden" />
                        <div className="mt-3 grid grid-cols-2 gap-1.5">
                          <div className="h-5 bg-gray-200/80 rounded-full" />
                          <div className="h-5 bg-gray-200/80 rounded-full" />
                        </div>
                      </div>
                    ))
                  ) : (
                    <>
                      <ActionableCard
                        icon={Hotel}
                        title="IPD Admission Advised"
                        count={actionables.ipd_admission}
                        subItems={ipAdmissionSubItems}
                        subItemsLayout="grid-2"
                        delay={0}
                      />
                      <ActionableCard
                        icon={Baby}
                        title="Obstetrics"
                        count={actionables.obstetrics}
                        subItems={obstetricsSubItems}
                        subItemsLayout="grid-2"
                        delay={0.05}
                      />
                      <ActionableCard
                        icon={Activity}
                        title={
                          <span className="flex flex-col gap-0.5">
                            <span>Radiology</span>
                            <span>Advised</span>
                          </span>
                        }
                        mobileTitle={
                          <span className="flex flex-col gap-0.5">
                            <span>Radiology</span>
                            <span>Advised</span>
                          </span>
                        }
                        count={actionables.radiology}
                        delay={0.1}
                      />
                      <ActionableCard
                        icon={TestTube}
                        title={
                          <span className="flex flex-col gap-0.5">
                            <span>Labs</span>
                            <span>Advised</span>
                          </span>
                        }
                        mobileTitle={
                          <span className="flex flex-col gap-0.5">
                            <span>Labs</span>
                            <span>Advised</span>
                          </span>
                        }
                        count={actionables.labs}
                        delay={0.15}
                      />
                      <ActionableCard
                        icon={UserCheck}
                        title={
                          <span className="flex flex-col gap-0.5">
                            <span>Follow-ups</span>
                            <span>Mentioned</span>
                          </span>
                        }
                        mobileTitle={
                          <span className="flex flex-col gap-0.5">
                            <span>Follow-ups</span>
                            <span>Mentioned</span>
                          </span>
                        }
                        count={actionables.followups}
                        delay={0.2}
                      />
                      <ActionableCard
                        icon={Users}
                        title={
                          <span className="flex flex-col gap-0.5">
                            <span>Referrals</span>
                            <span>Mentioned</span>
                          </span>
                        }
                        mobileTitle={
                          <span className="flex flex-col gap-0.5">
                            <span>Referrals</span>
                            <span>Mentioned</span>
                          </span>
                        }
                        count={actionables.referrals}
                        delay={0.25}
                      />
                      <ActionableCard
                        icon={Pill}
                        title={
                          <span className="flex flex-col gap-0.5">
                            <span>Medication</span>
                            <span>Orders</span>
                          </span>
                        }
                        mobileTitle={
                          <span className="flex flex-col gap-0.5">
                            <span>Medication</span>
                            <span>Orders</span>
                          </span>
                        }
                        count={actionables.pharmacy}
                        delay={0.3}
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Prescription Upload Trend */}
              <PrescriptionUploadTrend
                data={prescriptionData?.data}
                isLoading={isPrescriptionLoading}
                groupBy={prescriptionGroupBy}
                onGroupByChange={setPrescriptionGroupBy}
              />

              {/* 3. Conversion Analytics - Status Table */}
              <ConversionAnalytics
                data={conversionAnalyticsByType}
                isLoading={isOverviewLoading}
                isahhClient={isahhClient}
                startDate={appliedStartDate}
                endDate={appliedEndDate}
              />

              {/* 4. Doctor Level Performance & Conversion Rates */}
              {/* <DoctorPerformance /> */}

              {/* 5. OP to IP Conversion Rate */}
              {/* <OPtoIPConversion /> */}
            </div>

            {/* IP Opportunities - Right after Overview */}
            <IPOpportunities
              data={ipFunnelData ?? undefined}
              isLoading={isIPFunnelLoading}
              isahhClient={isahhClient}
            />

            {/* Obstetrics Opportunities - Right after IP Opportunities */}
            <ObstetricsOpportunities
              data={obstetricsFunnelData?.data}
              isLoading={isObstetricsFunnelLoading}
            />



            {/* Patient Engagement Performance */}
            {/* <PatientEngagementPerformance /> */}
          </div>
        </main>
      </div>
    </div>
  );
}
