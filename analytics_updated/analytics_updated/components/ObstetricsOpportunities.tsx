import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useState } from 'react';
import type { FunnelSummary, TrimesterBreakup, FunnelMetrics, ObstetricsFunnelResponse } from '@/lib/types/analytics-v2.types';

interface APIObstetricsFunnelItem {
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
  trimester_bucket: string;
}

type ObstetricsOpportunitiesData = APIObstetricsFunnelItem[] | ObstetricsFunnelResponse['data'];

interface ObstetricsOpportunitiesProps {
  data?: ObstetricsOpportunitiesData;
  isLoading?: boolean;
}

// Helper to map API item to internal FunnelMetrics structure
const mapToMetrics = (item: APIObstetricsFunnelItem | undefined) => {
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
    total_opportunities: item.total_opportunities,
    attempted: { count: item.attempted, percentage: item.attempted_pct },
    connected: { count: item.connected, percentage: item.connected_pct },
    admitted: { count: item.admitted, percentage: item.admitted_pct },
    future_bookings: { count: item.future_bookings, percentage: item.future_bookings_pct },
    conversion_rate: item.conversion_rate,
    cost_help: { count: item.cost_help ?? 0, percentage: item.cost_help_pct ?? 0 },
    insurance_loan_pending: { count: item.insurance_loan_pending ?? 0, percentage: item.insurance_loan_pending_pct ?? 0 },
    doctor_reports_dependency: { count: item.waiting_for_doctor_reports, percentage: item.waiting_for_doctor_reports_pct },
    second_opinion: { count: item.second_opinion ?? 0, percentage: item.second_opinion_pct ?? 0 },
    follow_up: { count: item.follow_up, percentage: item.follow_up_pct },
    lost: { count: item.lost, percentage: item.lost_rate },
    not_connected: { count: item.not_connected, percentage: item.not_connected_pct },
    not_worked: { count: item.pending, percentage: item.pending_pct },
  };
};

const ADMITTED_LABEL = process.env.NEXT_PUBLIC_CLIENT === 'ahh' ? 'Completed' : 'Admitted';
const CONVERSION_SUBLABEL = process.env.NEXT_PUBLIC_CLIENT === 'ahh'
  ? '((Completed + Bookings) / Connected)'
  : '((Admitted + Bookings) / Connected)';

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
    { label: 'Total Opportunities', count: summary.total_opportunities, percentage: null, bgColor: 'bg-blue-50', textColor: 'text-[#103A6D]', bold: true, borderColor: 'border-blue-200' },
    { label: 'Attempted', count: summary.attempted.count, percentage: summary.attempted.percentage, bgColor: 'bg-cyan-50', textColor: 'text-cyan-900', bold: false, borderColor: 'border-cyan-200' },
    { label: 'Connected', count: summary.connected.count, percentage: summary.connected.percentage, bgColor: 'bg-teal-50', textColor: 'text-teal-900', bold: false, borderColor: 'border-teal-200' },
    { label: ADMITTED_LABEL, count: summary.admitted.count, percentage: summary.admitted.percentage, bgColor: 'bg-emerald-100', textColor: 'text-emerald-900', bold: false, splitColumns: true, borderColor: 'border-emerald-300' },
    { label: 'Future Bookings', count: summary.future_bookings.count, percentage: summary.future_bookings.percentage, bgColor: 'bg-green-50', textColor: 'text-green-900', bold: false, splitColumns: true, borderColor: 'border-green-200' },
    {
      label: 'Conversion',
      sublabel: CONVERSION_SUBLABEL,
      percentage: Math.round(summary.conversion_rate),
      bgColor: 'bg-green-600',
      textColor: 'text-white',
      bold: true,
      isConversion: true,
      borderColor: 'border-green-700'
    },
    { label: 'Cost Help', count: summary.cost_help?.count ?? 0, percentage: summary.cost_help?.percentage ?? 0, bgColor: 'bg-purple-100', textColor: 'text-purple-900', bold: false, splitColumns: true, borderColor: 'border-purple-300' },
    { label: 'Insurance / Loan Pending', count: summary.insurance_loan_pending?.count ?? 0, percentage: summary.insurance_loan_pending?.percentage ?? 0, bgColor: 'bg-purple-100', textColor: 'text-purple-900', bold: false, splitColumns: true, borderColor: 'border-purple-300' },
    { label: 'Doctor Report Pending', count: summary.doctor_reports_dependency.count, percentage: summary.doctor_reports_dependency.percentage, bgColor: 'bg-purple-100', textColor: 'text-purple-900', bold: false, splitColumns: true, borderColor: 'border-purple-300' },
    { label: 'Second Opinion', count: summary.second_opinion?.count ?? 0, percentage: summary.second_opinion?.percentage ?? 0, bgColor: 'bg-purple-100', textColor: 'text-purple-900', bold: false, splitColumns: true, borderColor: 'border-purple-300' },
    { label: 'Follow Up', count: summary.follow_up.count, percentage: summary.follow_up.percentage, bgColor: 'bg-blue-100', textColor: 'text-blue-900', bold: false, splitColumns: true, borderColor: 'border-blue-300' },
    { label: 'Lost', count: summary.lost.count, percentage: summary.lost.percentage, bgColor: 'bg-red-600', textColor: 'text-white', bold: true, splitColumns: true, borderColor: 'border-red-700' },
    { label: 'Not Connected', count: summary.not_connected.count, percentage: summary.not_connected.percentage, bgColor: 'bg-red-100', textColor: 'text-red-900', bold: false, splitColumns: false, borderColor: 'border-red-300' },
    { label: 'Not Worked', count: summary.not_worked.count, percentage: summary.not_worked.percentage, bgColor: 'bg-amber-100', textColor: 'text-amber-900', bold: false, splitColumns: false, borderColor: 'border-amber-300' },
  ];
}

interface TrimesterBreakupRow {
  label: string;
  sublabel?: string;
  t1: any;
  t2: any;
  t3: any;
  others: any;
  bgColor: string;
  textColor: string;
  bold: boolean;
  splitColumns?: boolean;
  isConversion?: boolean;
}

function buildTrimesterBreakupData(breakup: TrimesterBreakup): TrimesterBreakupRow[] {
  return [
    {
      label: 'Total Opportunities',
      t1: { count: breakup.t1.total_opportunities },
      t2: { count: breakup.t2.total_opportunities },
      t3: { count: breakup.t3.total_opportunities },
      others: { count: breakup.others.total_opportunities },
      bgColor: 'bg-blue-50',
      textColor: 'text-[#103A6D]',
      bold: true
    },
    {
      label: 'Attempted',
      t1: breakup.t1.attempted,
      t2: breakup.t2.attempted,
      t3: breakup.t3.attempted,
      others: breakup.others.attempted,
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-900',
      bold: false
    },
    {
      label: 'Connected',
      t1: breakup.t1.connected,
      t2: breakup.t2.connected,
      t3: breakup.t3.connected,
      others: breakup.others.connected,
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-900',
      bold: false
    },
    {
      label: ADMITTED_LABEL,
      t1: breakup.t1.admitted,
      t2: breakup.t2.admitted,
      t3: breakup.t3.admitted,
      others: breakup.others.admitted,
      bgColor: 'bg-emerald-100',
      textColor: 'text-emerald-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Future Bookings',
      t1: breakup.t1.future_bookings,
      t2: breakup.t2.future_bookings,
      t3: breakup.t3.future_bookings,
      others: breakup.others.future_bookings,
      bgColor: 'bg-green-50',
      textColor: 'text-green-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Conversion',
      sublabel: CONVERSION_SUBLABEL,
      t1: { percentage: Math.round(breakup.t1.conversion_rate) },
      t2: { percentage: Math.round(breakup.t2.conversion_rate) },
      t3: { percentage: Math.round(breakup.t3.conversion_rate) },
      others: { percentage: Math.round(breakup.others.conversion_rate) },
      bgColor: 'bg-green-600',
      textColor: 'text-white',
      bold: true,
      isConversion: true
    },
    {
      label: 'Cost Help',
      t1: breakup.t1.cost_help,
      t2: breakup.t2.cost_help,
      t3: breakup.t3.cost_help,
      others: breakup.others.cost_help,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Insurance / Loan Pending',
      t1: breakup.t1.insurance_loan_pending,
      t2: breakup.t2.insurance_loan_pending,
      t3: breakup.t3.insurance_loan_pending,
      others: breakup.others.insurance_loan_pending,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Doctor Report Pending',
      t1: breakup.t1.doctor_reports_dependency,
      t2: breakup.t2.doctor_reports_dependency,
      t3: breakup.t3.doctor_reports_dependency,
      others: breakup.others.doctor_reports_dependency,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Second Opinion',
      t1: breakup.t1.second_opinion,
      t2: breakup.t2.second_opinion,
      t3: breakup.t3.second_opinion,
      others: breakup.others.second_opinion,
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Follow Up',
      t1: breakup.t1.follow_up,
      t2: breakup.t2.follow_up,
      t3: breakup.t3.follow_up,
      others: breakup.others.follow_up,
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-900',
      bold: false,
      splitColumns: true
    },
    {
      label: 'Lost',
      t1: breakup.t1.lost,
      t2: breakup.t2.lost,
      t3: breakup.t3.lost,
      others: breakup.others.lost,
      bgColor: 'bg-red-600',
      textColor: 'text-white',
      bold: true,
      splitColumns: true
    },
    {
      label: 'Not Connected',
      t1: breakup.t1.not_connected,
      t2: breakup.t2.not_connected,
      t3: breakup.t3.not_connected,
      others: breakup.others.not_connected,
      bgColor: 'bg-red-100',
      textColor: 'text-red-900',
      bold: false
    },
    {
      label: 'Not Worked',
      t1: breakup.t1.not_worked,
      t2: breakup.t2.not_worked,
      t3: breakup.t3.not_worked,
      others: breakup.others.not_worked,
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-900',
      bold: false
    },
  ];
}



// Mock data for different views removed as we are using live data

export function ObstetricsOpportunities({ data, isLoading = false }: ObstetricsOpportunitiesProps) {
  const [summaryView, setSummaryView] = useState('Total Opportunities');
  const isArrayData = Array.isArray(data);

  // Process data for Summary View (bucket = 'total')
  const summaryItem = isArrayData ? data.find(item => item.trimester_bucket === 'total') : undefined;
  const summary = !data ? null : isArrayData ? mapToMetrics(summaryItem) : data.summary;
  const cxoTableData = summary ? buildTableDataFromSummary(summary) : [];

  // Process data for Breakup View
  // Using explicit lookup to ensure 't1', 't2', 't3' match API response
  const trimesterBreakupData = !data
    ? []
    : isArrayData
      ? buildTrimesterBreakupData({
        t1: mapToMetrics(data.find(item => item.trimester_bucket === 'T1')),
        t2: mapToMetrics(data.find(item => item.trimester_bucket === 'T2')),
        t3: mapToMetrics(data.find(item => item.trimester_bucket === 'T3')),
        others: mapToMetrics(data.find(item => item.trimester_bucket === 'other' || item.trimester_bucket === 'others')),
      })
      : data.trimester_breakup
        ? buildTrimesterBreakupData(data.trimester_breakup)
        : [];
  const hasBreakup = isArrayData ? Boolean(data?.length) : Boolean(data?.trimester_breakup);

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
        <h2 className="text-lg sm:text-xl font-bold text-[#103A6D]">Obstetrics Opportunities</h2>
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
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <h3 className="text-base sm:text-lg font-semibold text-[#103A6D]">Opportunities Summary</h3>

              {/* Toggle between Total and Breakup */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSummaryView('Total Opportunities')}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors ${summaryView === 'Total Opportunities'
                    ? 'bg-[#103A6D] text-white border-[#103A6D]'
                    : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                    }`}
                >
                  Total Opportunities
                </button>
                {hasBreakup && (
                  <button
                    onClick={() => setSummaryView('Trimester Breakup')}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors ${summaryView === 'Trimester Breakup'
                      ? 'bg-[#103A6D] text-white border-[#103A6D]'
                      : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                      }`}
                  >
                    Trimester Breakup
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
                No Obstetrics opportunities data available
              </div>
            ) : summaryView === 'Total Opportunities' ? (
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
                      ) : (
                        <>
                          <td className="px-4 sm:px-6 py-2.5 sm:py-3 text-center">
                            <span className={`text-lg sm:text-2xl font-bold ${row.textColor}`}>
                              {row.count}
                            </span>
                          </td>
                          <td className="px-4 sm:px-6 py-2.5 sm:py-3 text-center">
                            {row.percentage !== null && (
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs sm:text-sm font-medium ${row.textColor} bg-white/50 backdrop-blur-sm shadow-sm`}>
                                {row.percentage}%
                              </span>
                            )}
                          </td>
                        </>
                      )}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-4 sm:px-6 py-1.5 sm:py-2 text-left text-xs sm:text-base font-bold text-[#103A6D] uppercase tracking-wider w-1/4">Metric</th>
                    <th className="px-4 sm:px-6 py-1.5 sm:py-2 text-center text-xs sm:text-base font-bold text-[#103A6D] uppercase tracking-wider">T1</th>
                    <th className="px-4 sm:px-6 py-1.5 sm:py-2 text-center text-xs sm:text-base font-bold text-[#103A6D] uppercase tracking-wider">T2</th>
                    <th className="px-4 sm:px-6 py-1.5 sm:py-2 text-center text-xs sm:text-base font-bold text-[#103A6D] uppercase tracking-wider">T3</th>
                    <th className="px-4 sm:px-6 py-1.5 sm:py-2 text-center text-xs sm:text-base font-bold text-[#103A6D] uppercase tracking-wider">Others</th>
                  </tr>
                </thead>
                <tbody>
                  {trimesterBreakupData.map((row, index) => (
                    <motion.tr
                      key={row.label}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
                      className={`${row.bgColor} border-b border-gray-200 last:border-b-0 hover:brightness-95 transition-all`}
                    >
                      {/* Metric Name */}
                      <td className={`px-4 sm:px-6 py-1.5 sm:py-2 text-left ${row.textColor} ${row.bold ? 'font-bold' : 'font-semibold'} text-xs sm:text-sm border-r border-gray-200`}>
                        {row.label}
                        {row.sublabel && (
                          <div className={`text-xs sm:text-sm font-normal ${row.textColor} opacity-90 mt-0.5`}>
                            {row.sublabel}
                          </div>
                        )}
                      </td>

                      {/* Values */}
                      {[row.t1, row.t2, row.t3, row.others].map((metric, i) => (
                        <td key={i} className={`px-4 sm:px-6 py-1.5 sm:py-2 text-center relative ${i < 3 ? 'border-r border-gray-200/50' : ''}`}>
                          <div className="flex flex-col items-center gap-1">
                            {row.isConversion ? (
                              <span className={`text-lg sm:text-2xl font-bold ${row.textColor}`}>
                                {metric.percentage}%
                              </span>
                            ) : (
                              <>
                                <span className={`text-sm sm:text-base font-bold ${row.textColor}`}>
                                  {metric.count}
                                </span>
                                {metric.percentage !== undefined && (
                                  <span className={`text-[11px] sm:text-xs font-medium ${row.textColor} opacity-80`}>
                                    ({metric.percentage}%)
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                        </td>
                      ))}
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
