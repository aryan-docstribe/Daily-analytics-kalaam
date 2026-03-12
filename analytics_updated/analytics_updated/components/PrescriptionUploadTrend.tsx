import { motion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { ModernBarChart } from './ModernBarChart';
import type { PrescriptionDataPoint } from '@/lib/types/analytics-v2.types';

interface PrescriptionUploadTrendProps {
  data?: PrescriptionDataPoint[];
  isLoading?: boolean;
  groupBy: 'date' | 'uploader';
  onGroupByChange: (value: 'date' | 'uploader') => void;
}

export function PrescriptionUploadTrend({ data, isLoading, groupBy, onGroupByChange }: PrescriptionUploadTrendProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="space-y-3 sm:space-y-4"
    >
      {/* Section Header */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] rounded-lg shadow-md">
          <BarChart3 className="size-4 sm:size-5 text-white" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#103A6D]">Prescription Upload Trend</h2>
      </div>

      {/* Chart Component */}
      <ModernBarChart
        data={data}
        isLoading={isLoading}
        groupBy={groupBy}
        onGroupByChange={onGroupByChange}
      />
    </motion.div>
  );
}
