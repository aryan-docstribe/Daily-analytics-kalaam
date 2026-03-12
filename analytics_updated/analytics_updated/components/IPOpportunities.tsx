import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useState } from 'react';
import type { FunnelSummary, AdmissionTypeBreakup, FunnelMetrics, IPAdmissionFunnelResponse } from '@/lib/types/analytics-v2.types';


interface APIFunnelItem {
  total_opportunities: number;
  pending: number;
  pending_pct: number;
  attempted: number;
  attempted_pct: number;
  not_connected: number;
  not_connected_pct: number;
  connected: number;
  connected_pct: number;
  admitted: number;
  admitted_pct: number;
  future_bookings: number;
  future_bookings_pct: number;
  conversion_rate: number;
  lost: number;
  lost_rate: number;
  follow_up: number;
  follow_up_pct: number;
  cost_help: number;
  cost_help_pct: number;
  waiting_for_doctor_reports: number;
  waiting_for_doctor_reports_pct: number;
  insurance_loan_pending: number;
  insurance_loan_pending_pct: number;
  second_opinion: number;
  second_opinion_pct: number;
  admission_type_bucket: string;
}

interface IPAdmissionFunnelV2Response {
  success: boolean;
  message: string;
  data: APIFunnelItem[];
  breakdown_by_type?: {
    patient_type: string;
    data: APIFunnelItem[];
  }[];
}

type IPOpportunitiesData =
  | APIFunnelItem[]
  | IPAdmissionFunnelResponse['data']
  | IPAdmissionFunnelResponse
  | IPAdmissionFunnelV2Response;

interface IPOpportunitiesProps {
  data?: IPOpportunitiesData;
  isLoading?: boolean;
  isahhClient?: boolean;
}

// Helper to map API item to internal FunnelMetrics structure
const mapToMetrics = (item: APIFunnelItem | undefined) => {
  if (!item) {
    // Return zeroed structure if item is missing
    return {
      total_opportunities: 0,
      attempted: { count: 0, percentage: 0 },
      connected: { count: 0, percentage: 0 },
      admitted: { count: 0, percentage: 0 },
      future_bookings: { count: 0, percentage: 0 },
      conversion_rate: 0,
      doctor_reports_dependency: { count: 0, percentage: 0 },
      follow_up: { count: 0, percentage: 0 },
      lost: { count: 0, percentage: 0 },
      not_connected: { count: 0, percentage: 0 },
      not_worked: { count: 0, percentage: 0 },
    };
  }

  return {
    total_opportunities: item.total_opportunities ?? 0,
    attempted: { count: item.attempted ?? 0, percentage: item.attempted_pct ?? 0 },
    connected: { count: item.connected ?? 0, percentage: item.connected_pct ?? 0 },
    admitted: { count: item.admitted ?? 0, percentage: item.admitted_pct ?? 0 },
    future_bookings: { count: item.future_bookings ?? 0, percentage: item.future_bookings_pct ?? 0 },
    conversion_rate: item.conversion_rate ?? 0,
    cost_help: { count: item.cost_help ?? 0, percentage: item.cost_help_pct ?? 0 },
    insurance_loan_pending: { count: item.insurance_loan_pending ?? 0, percentage: item.insurance_loan_pending_pct ?? 0 },
    doctor_reports_dependency: { count: item.waiting_for_doctor_reports ?? 0, percentage: item.waiting_for_doctor_reports_pct ?? 0 },
    second_opinion: { count: item.second_opinion ?? 0, percentage: item.second_opinion_pct ?? 0 },
    follow_up: { count: item.follow_up ?? 0, percentage: item.follow_up_pct ?? 0 },
    lost: { count: item.lost ?? 0, percentage: item.lost_rate ?? 0 },
    not_connected: { count: item.not_connected ?? 0, percentage: item.not_connected_pct ?? 0 },
    not_worked: { count: item.pending ?? 0, percentage: item.pending_pct ?? 0 },
  };
};

interface TableRow {
  label: string;
  sublabel?: string;
  count?: number;
  percentage?: number | null;
  bgColor: string;
  textColor: string;
  bold: boolean;
  splitColumns?: boolean;
  isConversion?: boolean;
  borderColor: string;
}

function buildTableDataFromSummary(summary: FunnelSummary): TableRow[] {
  return [
    {
      label: 'Total Opportunities',
      count: summary.total_opportunities,
      percentage: null,
      bgColor: 'bg-blue-50',
      textColor: 'text-[#103A6D]',
      bold: true,
      borderColor: 'border-blue-200'
    },
    {
      label: 'Attempted',
      count: summary.attempted.count,
      percentage: summary.attempted.percentage,
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-900',
      bold: false,
      borderColor: 'border-cyan-200'
    },
    {
      label: 'Connected',
      count: summary.connected.count,
      percentage: summary.connected.percentage,
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-900',
      bold: false,
      borderColor: 'border-teal-200'
    },
    {
      label: 'Admitted',
      count: summary.admitted.count,
      percentage: summary.admitted.percentage,
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-emerald-300'
    },
    {
      label: 'Future Bookings',
      count: summary.future_bookings.count,
      percentage: summary.future_bookings.percentage,
      bgColor: 'bg-green-50',
      textColor: 'text-green-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-green-200'
    },
    {
      label: 'Conversion',
      sublabel: '((Admitted + Bookings) / Connected)',
      percentage: Math.round(summary.conversion_rate),
      bgColor: 'bg-green-600',
      textColor: 'text-white',
      bold: true,
      isConversion: true,
      borderColor: 'border-green-700'
    },
    {
      label: 'Cost Help',
      count: summary.cost_help?.count ?? 0,
      percentage: summary.cost_help?.percentage ?? 0,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-purple-300'
    },
    {
      label: 'Insurance / Loan Pending',
      count: summary.insurance_loan_pending?.count ?? 0,
      percentage: summary.insurance_loan_pending?.percentage ?? 0,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-purple-300'
    },
    {
      label: 'Doctor Report Pending',
      count: summary.doctor_reports_dependency.count,
      percentage: summary.doctor_reports_dependency.percentage,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-purple-300'
    },
    {
      label: 'Second Opinion',
      count: summary.second_opinion?.count ?? 0,
      percentage: summary.second_opinion?.percentage ?? 0,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-purple-300'
    },
    {
      label: 'Follow Up',
      count: summary.follow_up.count,
      percentage: summary.follow_up.percentage,
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-900',
      bold: false,
      splitColumns: true,
      borderColor: 'border-blue-300'
    },
    {
      label: 'Lost',
      count: summary.lost.count,
      percentage: summary.lost.percentage,
      bgColor: 'bg-red-600',
      textColor: 'text-white',
      bold: true,
      splitColumns: true,
      borderColor: 'border-red-700'
    },
    {
      label: 'Not Connected',
      count: summary.not_connected.count,
      percentage: summary.not_connected.percentage,
      bgColor: 'bg-red-100',
      textColor: 'text-red-900',
      bold: false,
      splitColumns: false,
      borderColor: 'border-red-300'
    },
    {
      label: 'Not Worked',
      count: summary.not_worked.count,
      percentage: summary.not_worked.percentage,
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-900',
      bold: false,
      splitColumns: false,
      borderColor: 'border-amber-300'
    },
  ];
}

interface AdmissionTypeRow {
  label: string;
  sublabel?: string;
  surgical: any;
  medical: any;
  delivery: any;
  daycare: any;
  others: any;
  bgColor: string;
  textColor: string;
  bold: boolean;
  splitColumns?: boolean;
  isConversion?: boolean;
}

type BreakupMetricValue =
  | { total_opportunities: number }
  | { conversion_rate: number }
  | { count: number; percentage: number }
  | { count?: { count: number; percentage: number } };

function getMetricCount(value: BreakupMetricValue): number {
  if (typeof (value as any)?.count === 'number') return (value as any).count;
  if (typeof (value as any)?.count?.count === 'number') return (value as any).count.count;
  return 0;
}

function getMetricPercentage(value: BreakupMetricValue): number {
  if (typeof (value as any)?.percentage === 'number') return (value as any).percentage;
  if (typeof (value as any)?.count?.percentage === 'number') return (value as any).count.percentage;
  return 0;
}

function getMetricTotal(value: BreakupMetricValue): number {
  if (typeof (value as any)?.total_opportunities === 'number') return (value as any).total_opportunities;
  return getMetricCount(value);
}

function buildAdmissionTypeBreakupData(breakup: AdmissionTypeBreakup): AdmissionTypeRow[] {
  return [
    {
      label: 'Total Opportunities',
      surgical: { total_opportunities: breakup.surgical.total_opportunities },
      medical: { total_opportunities: breakup.medical.total_opportunities },
      delivery: { total_opportunities: breakup.delivery.total_opportunities },
      daycare: { total_opportunities: breakup.daycare.total_opportunities },
      others: { total_opportunities: breakup.others.total_opportunities },
      bgColor: 'bg-blue-50',
      textColor: 'text-[#103A6D]',
      bold: true
    },
    {
      label: 'Attempted',
      surgical: breakup.surgical.attempted,
      medical: breakup.medical.attempted,
      delivery: breakup.delivery.attempted,
      daycare: breakup.daycare.attempted,
      others: breakup.others.attempted,
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-900',
      bold: false
    },
    {
      label: 'Connected',
      surgical: breakup.surgical.connected,
      medical: breakup.medical.connected,
      delivery: breakup.delivery.connected,
      daycare: breakup.daycare.connected,
      others: breakup.others.connected,
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-900',
      bold: false
    },
    {
      label: 'Admitted',
      surgical: breakup.surgical.admitted,
      medical: breakup.medical.admitted,
      delivery: breakup.delivery.admitted,
      daycare: breakup.daycare.admitted,
      others: breakup.others.admitted,
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Future Bookings',
      surgical: breakup.surgical.future_bookings,
      medical: breakup.medical.future_bookings,
      delivery: breakup.delivery.future_bookings,
      daycare: breakup.daycare.future_bookings,
      others: breakup.others.future_bookings,
      bgColor: 'bg-green-50',
      textColor: 'text-green-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Conversion',
      sublabel: '((Admitted + Bookings) / Connected)',
      surgical: { conversion_rate: breakup.surgical.conversion_rate },
      medical: { conversion_rate: breakup.medical.conversion_rate },
      delivery: { conversion_rate: breakup.delivery.conversion_rate },
      daycare: { conversion_rate: breakup.daycare.conversion_rate },
      others: { conversion_rate: breakup.others.conversion_rate },
      bgColor: 'bg-green-600',
      textColor: 'text-white',
      bold: true,
      isConversion: true
    },
    {
      label: 'Cost Help',
      surgical: breakup.surgical.cost_help,
      medical: breakup.medical.cost_help,
      delivery: breakup.delivery.cost_help,
      daycare: breakup.daycare.cost_help,
      others: breakup.others.cost_help,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Insurance / Loan Pending',
      surgical: breakup.surgical.insurance_loan_pending,
      medical: breakup.medical.insurance_loan_pending,
      delivery: breakup.delivery.insurance_loan_pending,
      daycare: breakup.daycare.insurance_loan_pending,
      others: breakup.others.insurance_loan_pending,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Doctor Report Pending',
      surgical: breakup.surgical.doctor_reports_dependency,
      medical: breakup.medical.doctor_reports_dependency,
      delivery: breakup.delivery.doctor_reports_dependency,
      daycare: breakup.daycare.doctor_reports_dependency,
      others: breakup.others.doctor_reports_dependency,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Second Opinion',
      surgical: breakup.surgical.second_opinion,
      medical: breakup.medical.second_opinion,
      delivery: breakup.delivery.second_opinion,
      daycare: breakup.daycare.second_opinion,
      others: breakup.others.second_opinion,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Follow Up',
      surgical: breakup.surgical.follow_up,
      medical: breakup.medical.follow_up,
      delivery: breakup.delivery.follow_up,
      daycare: breakup.daycare.follow_up,
      others: breakup.others.follow_up,
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Lost',
      surgical: breakup.surgical.lost,
      medical: breakup.medical.lost,
      delivery: breakup.delivery.lost,
      daycare: breakup.daycare.lost,
      others: breakup.others.lost,
      bgColor: 'bg-red-600',
      textColor: 'text-white',
      bold: true,
      splitColumns: true
    },
    {
      label: 'Not Connected',
      surgical: breakup.surgical.not_connected,
      medical: breakup.medical.not_connected,
      delivery: breakup.delivery.not_connected,
      daycare: breakup.daycare.not_connected,
      others: breakup.others.not_connected,
      bgColor: 'bg-red-100',
      textColor: 'text-red-900',
      bold: false
    },
    {
      label: 'Not Worked',
      surgical: breakup.surgical.not_worked,
      medical: breakup.medical.not_worked,
      delivery: breakup.delivery.not_worked,
      daycare: breakup.daycare.not_worked,
      others: breakup.others.not_worked,
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-900',
      bold: false
    },
  ];
}

export function IPOpportunities({ data, isLoading = false, isahhClient = false }: IPOpportunitiesProps) {
  const [summaryView, setSummaryView] = useState('Total Admissions');
  const [patientTypeTab, setPatientTypeTab] = useState('total');

  const isLegacyResponse = Boolean(!Array.isArray(data) && (data as IPAdmissionFunnelResponse | undefined)?.data?.summary);
  const legacyData = isLegacyResponse ? (data as IPAdmissionFunnelResponse).data : null;

  const isV2Response = Boolean(!Array.isArray(data) && Array.isArray((data as IPAdmissionFunnelV2Response | undefined)?.data));
  const v2Data = isV2Response ? (data as IPAdmissionFunnelV2Response) : null;

  const baseArrayData = Array.isArray(data) ? data : v2Data?.data;
  const breakdownByType = v2Data?.breakdown_by_type ?? [];
  const patientTypeTabs = [
    { key: 'total', label: 'Total' },
    ...breakdownByType.map((item) => {
      const type = (item.patient_type ?? '').toLowerCase();
      const normalizedType = type === 'obstetrics'
        ? 'obs'
        : type === 'gynaecology'
          ? 'gynae'
          : type === 'pediatrics'
            ? 'pediatric'
            : type;
      const labelMap: Record<string, string> = {
        obs: 'Obstetrics',
        gynae: 'Gynae',
        pediatric: 'Pediatric',
      };
      return {
        key: normalizedType || 'unknown',
        label: labelMap[normalizedType] ?? item.patient_type ?? 'Unknown',
      };
    }),
  ]
    .filter((item, index, arr) => arr.findIndex((entry) => entry.key === item.key) === index)
    .sort((a, b) => {
      const order = ['total', 'obs', 'gynae', 'pediatric'];
      const aIndex = order.indexOf(a.key);
      const bIndex = order.indexOf(b.key);
      if (aIndex === -1 && bIndex === -1) return a.label.localeCompare(b.label);
      if (aIndex === -1) return 1;
      if (bIndex === -1) return -1;
      return aIndex - bIndex;
    });

  const activePatientType = patientTypeTabs.some((tab) => tab.key === patientTypeTab) ? patientTypeTab : 'total';
  const selectedTypeData = activePatientType === 'total'
    ? baseArrayData
    : breakdownByType.find((item) => (item.patient_type ?? '').toLowerCase() === activePatientType)?.data;

  // Process data for Summary View (bucket = 'total')
  const summaryItem = selectedTypeData?.find(item => item.admission_type_bucket === 'total');
  const summary = !data
    ? null
    : Array.isArray(selectedTypeData)
      ? mapToMetrics(summaryItem)
      : legacyData?.summary ?? null;
  const cxoTableData = summary ? buildTableDataFromSummary(summary) : [];

  // Process data for Breakup View
  const admissionTypeBreakupData = !data
    ? []
    : Array.isArray(selectedTypeData)
      ? buildAdmissionTypeBreakupData({
        surgical: mapToMetrics(selectedTypeData.find(item => item.admission_type_bucket === 'surgical')),
        medical: mapToMetrics(selectedTypeData.find(item => item.admission_type_bucket === 'medical')),
        delivery: mapToMetrics(selectedTypeData.find(item => item.admission_type_bucket === 'delivery')),
        daycare: mapToMetrics(selectedTypeData.find(item => item.admission_type_bucket === 'daycare')),
        others: mapToMetrics(selectedTypeData.find(item => item.admission_type_bucket === 'other' || item.admission_type_bucket === 'others')),
      })
      : legacyData?.admission_type_breakup
        ? buildAdmissionTypeBreakupData(legacyData.admission_type_breakup)
        : [];
  const hasBreakup = Array.isArray(selectedTypeData) ? Boolean(selectedTypeData?.length) : Boolean(legacyData?.admission_type_breakup);
  const renderBreakupCell = (value: BreakupMetricValue, isConversion?: boolean, splitColumns?: boolean) => {
    if (isConversion) {
      return <span className="text-2xl sm:text-4xl">{Math.round((value as any).conversion_rate ?? 0)}%</span>;
    }

    if (splitColumns) {
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <span className="text-base sm:text-xl">{getMetricCount(value)}</span>
          <span className="text-base sm:text-xl">{getMetricPercentage(value)}%</span>
        </div>
      );
    }

    return <span className="text-base sm:text-xl">{getMetricTotal(value)}</span>;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="space-y-3 sm:space-y-4"
    >
      {/* Section Header */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] rounded-lg shadow-md">
          <TrendingUp className="size-4 sm:size-5 text-white" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#103A6D]">IP Opportunities</h2>
      </div>

      <div className="space-y-4 sm:space-y-6">
        {/* CXO Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white/80 backdrop-blur-xl border border-gray-200/50 rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-gray-200/50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <h3 className="text-base sm:text-lg font-semibold text-[#103A6D] shrink-0">
                Opportunities Summary
              </h3>

              <div
                className={`order-3 sm:order-2 w-full sm:w-auto sm:flex-1 flex items-center gap-2 overflow-x-auto sm:justify-center scrollbar-thin scrollbar-thumb-[#103A6D]/60 scrollbar-track-transparent pb-1 sm:pb-0 ${isahhClient && patientTypeTabs.length > 1 ? '' : 'hidden sm:flex'
                  }`}
              >
                {isahhClient && patientTypeTabs.length > 1
                  ? patientTypeTabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setPatientTypeTab(tab.key)}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors shrink-0 whitespace-nowrap ${activePatientType === tab.key
                        ? 'bg-[#103A6D] text-white border-[#103A6D]'
                        : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))
                  : null}
              </div>

              {/* Toggle between Total and Breakup */}
              <div className="order-2 sm:order-3 flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  onClick={() => setSummaryView('Total Admissions')}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors ${summaryView === 'Total Admissions'
                    ? 'bg-[#103A6D] text-white border-[#103A6D]'
                    : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                    }`}
                >
                  Total Admissions
                </button>
                {hasBreakup && (
                  <button
                    onClick={() => setSummaryView('Admission Type Breakup')}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors ${summaryView === 'Admission Type Breakup'
                      ? 'bg-[#103A6D] text-white border-[#103A6D]'
                      : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                      }`}
                  >
                    Admission Type Breakup
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Table Structure */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="px-4 sm:px-6 py-6">
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, row) => (
                    <div key={row} className="grid grid-cols-3 gap-3 items-center">
                      <div className="h-4 bg-gray-200 rounded animate-pulse" />
                      <div className="h-4 bg-gray-200/80 rounded animate-pulse" />
                      <div className="h-4 bg-gray-200/80 rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              </div>
            ) : !data ? (
              <div className="flex items-center justify-center py-12 text-[#103A6D]/60">
                No IP opportunities data available
              </div>
            ) : summaryView === 'Total Admissions' ? (
              <table className="w-full">
                <tbody>
                  {cxoTableData.map((row, index) => (
                    <motion.tr
                      key={row.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      className={`${row.bgColor} border-b border-gray-200 last:border-b-0 hover:brightness-95 transition-all`}
                    >
                      {/* Label Column */}
                      <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-left ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-sm sm:text-base border-r border-gray-200`}>
                        {row.label}
                        {row.sublabel && (
                          <div className={`text-xs sm:text-sm font-normal ${row.textColor} opacity-90 mt-0.5`}>
                            {row.sublabel}
                          </div>
                        )}
                      </td>

                      {/* Value Columns */}
                      {row.isConversion ? (
                        <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-center ${row.textColor} font-bold text-2xl sm:text-4xl`} colSpan={2}>
                          {row.percentage}%
                        </td>
                      ) : row.splitColumns ? (
                        <>
                          <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-base sm:text-xl border-r border-gray-200`}>
                            {row.count}
                          </td>
                          <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-base sm:text-xl`}>
                            {row.percentage}%
                          </td>
                        </>
                      ) : (
                        <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-base sm:text-xl`} colSpan={2}>
                          {row.count !== undefined && row.count !== null ? (
                            row.percentage !== null ? `${row.count} (${row.percentage}%)` : row.count
                          ) : null}
                        </td>
                      )}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b-2 border-gray-300">
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D] border-r border-gray-300">
                      Admission Type
                    </th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D] border-r border-gray-300">
                      Surgical
                    </th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D] border-r border-gray-300">
                      Medical Management
                    </th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D] border-r border-gray-300">
                      Delivery
                    </th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D] border-r border-gray-300">
                      Daycare
                    </th>
                    <th className="px-4 sm:px-6 py-3 sm:py-4 text-center text-sm sm:text-base font-bold text-[#103A6D]">
                      Others
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {admissionTypeBreakupData.map((row, index) => (
                    <motion.tr
                      key={row.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      className={`${row.bgColor} border-b border-gray-200 last:border-b-0 hover:brightness-95 transition-all`}
                    >
                      {/* Label Column */}
                      <td className={`px-4 sm:px-6 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-sm sm:text-base border-r border-gray-200`}>
                        {row.label}
                        {row.sublabel && (
                          <div className={`text-xs sm:text-sm font-normal ${row.textColor} opacity-90 mt-0.5`}>
                            {row.sublabel}
                          </div>
                        )}
                      </td>

                      {/* Surgical Column */}
                      <td className={`px-3 sm:px-4 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} border-r border-gray-200`}>
                        {renderBreakupCell(row.surgical, row.isConversion, row.splitColumns)}
                      </td>

                      {/* Medical Management Column */}
                      <td className={`px-3 sm:px-4 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} border-r border-gray-200`}>
                        {renderBreakupCell(row.medical, row.isConversion, row.splitColumns)}
                      </td>

                      {/* Delivery Column */}
                      <td className={`px-3 sm:px-4 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} border-r border-gray-200`}>
                        {renderBreakupCell(row.delivery, row.isConversion, row.splitColumns)}
                      </td>

                      {/* Daycare Column */}
                      <td className={`px-3 sm:px-4 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} border-r border-gray-200`}>
                        {renderBreakupCell(row.daycare, row.isConversion, row.splitColumns)}
                      </td>

                      {/* Others Column */}
                      <td className={`px-3 sm:px-4 py-2.5 sm:py-3 text-center ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'}`}>
                        {renderBreakupCell(row.others, row.isConversion, row.splitColumns)}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
