import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Loader2, FileDown, AlertCircle, UserCheck, UserX } from 'lucide-react';

import type { ConversionCategory } from '@/lib/types/analytics-v2.types';
import { AnalyticsService } from '@/lib/services/analytics.service';
import { useAuth } from '@/lib/context/auth-context';

interface ConversionData {
  category: string;
  totalCount: number;
  connected: number;
  notConnected: number;
  converted: number;
  booking: number;
  followUp: number;
  lost: number;
  pending: number;
  convRate: number;
  lostRate: number;
}

interface ConversionRow extends ConversionData {
  isTotal?: boolean;
}

type ConversionTabKey = 'total' | 'gynae' | 'obs' | 'pediatric';

interface ConversionAnalyticsProps {
  data: Record<ConversionTabKey, ConversionCategory[]>;
  isLoading?: boolean;
  isahhClient?: boolean;
  startDate: string;
  endDate: string;
}

function mapApiDataToConversionData(apiData: ConversionCategory[]): ConversionData[] {
  if (!apiData || !Array.isArray(apiData)) return [];

  return apiData.map(item => ({
    category: item.category,
    totalCount: item.total_count,
    connected: item.connected ?? 0,
    notConnected: item.not_connected ?? 0,
    converted: item.converted,
    booking: item.booking,
    followUp: item.follow_up,
    lost: item.lost,
    pending: item.pending,
    convRate: Math.round(item.conversion_rate),
    lostRate: Math.round(item.lost_rate),
  }));
}

const getConversionRateColor = (rate: number) => {
  if (rate >= 90) return 'bg-green-700';
  if (rate >= 80) return 'bg-green-600';
  if (rate >= 75) return 'bg-green-500';
  if (rate >= 70) return 'bg-green-400';
  return 'bg-green-300';
};

const getLostRateColor = (rate: number) => {
  if (rate >= 15) return 'bg-red-700';
  if (rate >= 10) return 'bg-red-600';
  if (rate >= 5) return 'bg-red-500';
  if (rate >= 3) return 'bg-red-400';
  return 'bg-red-300';
};

const formatCount = (value: number) => String(value);

type DownloadState = 'idle' | 'downloading' | 'success' | 'error';

export function ConversionAnalytics({
  data,
  isLoading = false,
  isahhClient = false,
  startDate,
  endDate,
}: ConversionAnalyticsProps) {
  const [activeTab, setActiveTab] = useState<ConversionTabKey>('total');
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');
  const { user } = useAuth();
  const isKalinga = user?.client?.toLowerCase() === 'kalinga';

  const tabs: { key: ConversionTabKey; label: string }[] = [
    { key: 'total', label: 'Total' },
    { key: 'gynae', label: 'Gynae' },
    { key: 'obs', label: 'Obstetrics' },
    { key: 'pediatric', label: 'Pediatric' },
  ];

  const conversionData = useMemo(
    () => mapApiDataToConversionData(data?.[activeTab] ?? []),
    [data, activeTab]
  );

  const rows: ConversionRow[] = conversionData;
  const isEmpty = conversionData.length === 0;
  const shouldShowSkeleton = isLoading || isEmpty;
  const tableRowCount = 8;

  const handleDownload = async () => {
    if (downloadState === 'downloading') return;
    setDownloadState('downloading');
    try {
      const { blob, filename } = await AnalyticsService.exportOverview(startDate, endDate);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setDownloadState('success');
      setTimeout(() => setDownloadState('idle'), 2500);
    } catch {
      setDownloadState('error');
      setTimeout(() => setDownloadState('idle'), 2500);
    }
  };

  const downloadButtonConfig = {
    idle: {
      icon: <FileDown className="size-3.5 sm:size-4" />,
      label: 'Download Report',
      className: 'text-[#103A6D] hover:bg-blue-50 border-transparent',
    },
    downloading: {
      icon: <Loader2 className="size-3.5 sm:size-4 animate-spin" />,
      label: 'Downloading...',
      className: 'text-blue-600 bg-blue-50 border-blue-200 cursor-not-allowed',
    },
    success: {
      icon: <CheckCircle className="size-3.5 sm:size-4" />,
      label: 'Downloaded!',
      className: 'text-green-600 bg-green-50 border-green-200',
    },
    error: {
      icon: <AlertCircle className="size-3.5 sm:size-4" />,
      label: 'Failed',
      className: 'text-red-600 bg-red-50 border-red-200',
    },
  };

  const btnCfg = downloadButtonConfig[downloadState];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 shadow-xl overflow-hidden"
    >
      {/* Animated progress bar while downloading */}
      <AnimatePresence>
        {downloadState === 'downloading' && (
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5, ease: 'easeInOut' }}
            className="h-0.5 bg-linear-to-r from-[#103A6D] via-blue-400 to-[#103A6D] origin-left"
          />
        )}
        {downloadState === 'success' && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="h-0.5 bg-green-400"
          />
        )}
      </AnimatePresence>

      <div className="p-4 sm:p-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-base sm:text-lg font-bold text-[#103A6D]">Conversion Analytics</h3>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              {/* Download Report Button — only for Kalinga client */}
              {isKalinga && (
                <motion.button
                  onClick={handleDownload}
                  disabled={downloadState === 'downloading'}
                  whileTap={downloadState !== 'downloading' ? { scale: 0.96 } : {}}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm rounded-lg border transition-all duration-300 ${btnCfg.className}`}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={downloadState}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-1.5"
                    >
                      {btnCfg.icon}
                      <span className="hidden sm:inline">{btnCfg.label}</span>
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              )}

              {isahhClient && (
                <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible scrollbar-thin scrollbar-thumb-[#103A6D]/60 scrollbar-track-transparent pb-1 sm:pb-0">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`shrink-0 px-3 py-1.5 text-xs sm:text-sm rounded-full border font-medium transition-colors whitespace-nowrap ${isActive
                            ? 'bg-[#103A6D] text-white border-[#103A6D]'
                            : 'bg-white/70 text-[#103A6D] border-gray-200 hover:bg-blue-50'
                          }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Table - Desktop */}
        <div className="hidden lg:block overflow-x-auto relative">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-[#103A6D]/70 pb-3 pr-4">Category</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Total</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Connected</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Not Connected</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Converted</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Booking</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Follow-up</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Lost</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Pending</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Conv. Rate</th>
                <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Lost Rate</th>
              </tr>
            </thead>
            <tbody className={`transition-opacity duration-300 ${shouldShowSkeleton ? 'opacity-0' : 'opacity-100'}`}>
              {rows.map((row, index) => (
                <motion.tr
                  key={`${row.category}-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  className={`${row.isTotal
                      ? 'border-t border-gray-200 bg-slate-50/80'
                      : 'border-b border-gray-100 hover:bg-blue-50/30'
                    } transition-colors`}
                >
                  <td className={`py-4 pr-4 text-sm text-[#103A6D] ${row.isTotal ? 'font-semibold' : 'font-medium'}`}>
                    {row.category}
                  </td>
                  <td className={`py-4 px-4 text-sm text-[#103A6D] text-center ${row.isTotal ? 'font-semibold' : ''}`}>
                    {row.totalCount}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-sm text-green-700">
                      <UserCheck className="size-4 text-green-700" strokeWidth={2} />
                      {formatCount(row.connected)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                      <UserX className="size-4 text-slate-600" strokeWidth={2} />
                      {formatCount(row.notConnected)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-sm text-green-600">
                      <CheckCircle className="size-4 text-green-600" strokeWidth={2} />
                      {row.converted}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-blue-600 text-center font-medium">{row.booking}</td>
                  <td className="py-4 px-4 text-sm text-orange-600 text-center">{row.followUp}</td>
                  <td className="py-4 px-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-sm text-red-600">
                      <XCircle className="size-4 text-red-600" strokeWidth={2} />
                      {row.lost}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-[#103A6D] text-center">{row.pending}</td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-flex items-center justify-center px-3 py-1 ${getConversionRateColor(row.convRate)} text-white text-xs font-semibold rounded-full`}>
                      {row.convRate}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-flex items-center justify-center px-3 py-1 ${getLostRateColor(row.lostRate)} text-white text-xs font-semibold rounded-full`}>
                      {row.lostRate}%
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
            {shouldShowSkeleton && (
              <tbody>
                {Array.from({ length: tableRowCount }).map((_, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    {Array.from({ length: 11 }).map((_, col) => (
                      <td key={col} className="py-4 px-4">
                        <div className="h-4 bg-gray-200/80 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>

        {/* Table - Mobile/Tablet */}
        <div className="lg:hidden overflow-x-auto -mx-4 sm:-mx-6 relative">
          <div className="inline-block min-w-full align-middle">
            <div
              className="overflow-x-auto px-4 sm:px-6"
              style={{ scrollbarWidth: 'thin', scrollbarColor: '#103A6D #e5e7eb' }}
            >
              <style>{`
                .lg\\:hidden::-webkit-scrollbar { height: 8px; }
                .lg\\:hidden::-webkit-scrollbar-track { background: #f3f4f6; border-radius: 4px; }
                .lg\\:hidden::-webkit-scrollbar-thumb { background: #103A6D; border-radius: 4px; }
                .lg\\:hidden::-webkit-scrollbar-thumb:hover { background: #1a5a9d; }
              `}</style>
              <table className="min-w-full" style={{ minWidth: '1000px' }}>
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left text-xs font-semibold text-[#103A6D]/70 pb-3 pr-3 whitespace-nowrap">Category</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Total</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Connected</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Not Connected</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Conv.</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Booking</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Follow-up</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Lost</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Pending</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Rate</th>
                    <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-3 whitespace-nowrap">Lost Rate</th>
                  </tr>
                </thead>
                <tbody className={`transition-opacity duration-300 ${shouldShowSkeleton ? 'opacity-0' : 'opacity-100'}`}>
                  {rows.map((row, index) => (
                    <tr
                      key={`${row.category}-${index}`}
                      className={`${row.isTotal
                          ? 'border-t border-gray-200 bg-slate-50/80'
                          : 'border-b border-gray-100 hover:bg-blue-50/30'
                        } transition-colors`}
                    >
                      <td className={`py-3 pr-3 text-xs sm:text-sm text-[#103A6D] ${row.isTotal ? 'font-semibold' : 'font-medium'} whitespace-nowrap`}>
                        {row.category}
                      </td>
                      <td className={`py-3 px-3 text-xs sm:text-sm text-[#103A6D] text-center ${row.isTotal ? 'font-semibold' : ''}`}>
                        {row.totalCount}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-green-700">
                          <span className="flex items-center justify-center size-3.5 bg-green-100 rounded-full">
                            <UserCheck className="size-2 text-green-700" strokeWidth={3} />
                          </span>
                          {formatCount(row.connected)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-slate-600">
                          <span className="flex items-center justify-center size-3.5 bg-slate-100 rounded-full">
                            <UserX className="size-2 text-slate-600" strokeWidth={3} />
                          </span>
                          {formatCount(row.notConnected)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-green-600">
                          <span className="flex items-center justify-center size-3.5 bg-green-100 rounded-full">
                            <CheckCircle className="size-2 text-green-600" strokeWidth={3} />
                          </span>
                          {row.converted}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs sm:text-sm text-blue-600 text-center font-medium">{row.booking}</td>
                      <td className="py-3 px-3 text-xs sm:text-sm text-orange-600 text-center">{row.followUp}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm text-red-600">
                          <span className="flex items-center justify-center size-3.5 bg-red-100 rounded-full">
                            <XCircle className="size-2 text-red-600" strokeWidth={3} />
                          </span>
                          {row.lost}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs sm:text-sm text-[#103A6D] text-center">{row.pending}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center justify-center px-2 py-1 ${getConversionRateColor(row.convRate)} text-white text-xs font-semibold rounded-full whitespace-nowrap`}>
                          {row.convRate}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center justify-center px-2 py-1 ${getLostRateColor(row.lostRate)} text-white text-xs font-semibold rounded-full whitespace-nowrap`}>
                          {row.lostRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
                {shouldShowSkeleton && (
                  <tbody>
                    {Array.from({ length: tableRowCount }).map((_, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        {Array.from({ length: 11 }).map((_, col) => (
                          <td key={col} className="py-3 px-3">
                            <div className="h-4 bg-gray-200/80 rounded animate-pulse" />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                )}
              </table>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
