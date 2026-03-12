import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { OutreachReportTable } from './OutreachReportTable';
import { TrendChart } from './TrendChart';

export function PatientEngagementPerformance() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="space-y-4 sm:space-y-6"
    >
      {/* Section Header */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-[#103A6D] to-[#1a5a9d] rounded-lg shadow-md">
          <Activity className="size-4 sm:size-5 text-white" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#103A6D]">Patient Engagement Performance</h2>
      </div>

      {/* Subsections */}
      <div className="space-y-4 sm:space-y-6">
        {/* Outreach Performance */}
        <OutreachReportTable />

        {/* Hourly/Daily Performance */}
        <TrendChart />
      </div>
    </motion.div>
  );
}
