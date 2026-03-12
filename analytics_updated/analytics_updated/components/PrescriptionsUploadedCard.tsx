import { motion } from 'framer-motion';
import { FileText, TrendingUp } from 'lucide-react';

interface PrescriptionsUploadedCardProps {
  total: number;
  opd: number;
  gynae: number;
  growthRate: number;
  dateRange: string;
  isLoading?: boolean;
}

export function PrescriptionsUploadedCard({
  total,
  opd,
  gynae,
  growthRate,
  dateRange,
  isLoading = false,
}: PrescriptionsUploadedCardProps) {
  const opdPercentage = total > 0 ? Math.round((opd / total) * 100) : 0;
  const gynaePercentage = total > 0 ? Math.round((gynae / total) * 100) : 0;
  const isPositiveGrowth = growthRate >= 0;
  const opdLabel = process.env.NEXT_PUBLIC_CLIENT === 'ahh' ? 'Pediatrics' : 'OPD';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] rounded-xl p-4 sm:p-5 shadow-xl border border-white/20 min-h-[80px] sm:min-h-[80px]"
    >
      <div className="flex items-center justify-between gap-4">
        {/* Left: Icon and Label */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/20 backdrop-blur-xl rounded-lg">
            <FileText className="size-5 sm:size-6 text-white" />
          </div>
          <div>
            <p className="text-white/70 text-xs sm:text-sm">Total Prescriptions Uploaded</p>
            <p className="text-white/50 text-xs mt-0.5">{dateRange}</p>
          </div>
        </div>

        {/* Right: Count and Growth */}
        {isLoading ? (
          <div className="flex flex-col items-end gap-2 w-full sm:w-auto animate-pulse">
            <div className="flex items-baseline gap-2">
              <div className="h-7 sm:h-8 w-16 sm:w-20 bg-white/20 rounded-md" />
              <div className="h-4 w-12 bg-white/15 rounded-full" />
            </div>
            <div className="flex items-center gap-2 text-xs text-white/70">
              <div className="h-3 w-20 bg-white/15 rounded" />
              <span className="text-white/30">|</span>
              <div className="h-3 w-20 bg-white/15 rounded" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl sm:text-4xl font-bold text-white">{total.toLocaleString()}</h3>
              {growthRate !== 0 && (
                <div className={`flex items-center gap-1 ${isPositiveGrowth ? 'bg-green-400/20' : 'bg-red-400/20'} px-2 py-0.5 rounded-full`}>
                  <TrendingUp className={`size-3.5 ${isPositiveGrowth ? 'text-green-300' : 'text-red-300 rotate-180'}`} />
                  <span className={`${isPositiveGrowth ? 'text-green-300' : 'text-red-300'} text-xs font-semibold`}>
                    {isPositiveGrowth ? '+' : ''}{growthRate}%
                  </span>
                </div>
              )}
            </div>

            {/* Compact Breakdown */}
            <div className="flex items-center gap-2 text-xs text-white/70">
              <span>{opdLabel}: <span className="font-semibold text-white">{opd}</span> <span className="text-white/50">({opdPercentage}%)</span></span>
              <span className="text-white/40">|</span>
              <span>Gynaec: <span className="font-semibold text-white">{gynae}</span> <span className="text-white/50">({gynaePercentage}%)</span></span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
