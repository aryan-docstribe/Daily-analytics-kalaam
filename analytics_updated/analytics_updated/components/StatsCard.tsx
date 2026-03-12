import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: LucideIcon;
  gradient: string;
  delay?: number;
}

export function StatsCard({ 
  title, 
  value, 
  subtitle,
  change, 
  trend = 'neutral', 
  icon: Icon,
  gradient,
  delay = 0
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -2, scale: 1.02 }}
      className="relative group"
    >
      <div className={`bg-gradient-to-br from-white to-blue-50/30 border-l-4 border-[#103A6D] rounded-lg p-3 sm:p-5 shadow-md hover:shadow-xl transition-all duration-300`}>
        <div className="space-y-2 sm:space-y-3">
          <p className="text-xs sm:text-sm font-medium text-[#103A6D]">{title}</p>
          <p className="text-2xl sm:text-4xl font-bold text-[#103A6D]">{value || '0'}</p>
          {subtitle && (
            <p className="text-xs sm:text-sm font-medium text-[#103A6D]/70">{subtitle}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}