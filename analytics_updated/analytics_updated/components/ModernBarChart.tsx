import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { Download } from 'lucide-react';
import { useMemo } from 'react';
import type { PrescriptionDataPoint } from '@/lib/types/analytics-v2.types';

interface ModernBarChartProps {
  data?: PrescriptionDataPoint[];
  isLoading?: boolean;
  groupBy: 'date' | 'uploader';
  onGroupByChange: (value: 'date' | 'uploader') => void;
}

export function ModernBarChart({ data, isLoading, groupBy, onGroupByChange }: ModernBarChartProps) {
  const chartData = useMemo(() => {
    if (data && data.length > 0) {
      return data.map(item => ({
        name: 'time_bucket' in item
          ? new Date(item.time_bucket).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : item.uploader_name,
        value: item.total_prescriptions,
        ...item
      }));
    }

    return [];
  }, [data]);

  const chartHeight = useMemo(() => {
    const count = chartData.length;
    const perItem = groupBy === 'uploader' ? 38 : 30;
    return Math.min(520, Math.max(420, count * perItem));
  }, [chartData, groupBy]);

  const handleExportCSV = () => {
    const csvContent = [
      ['Period', 'Uploads'],
      ...chartData.map(item => [item.name, item.value])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prescription-uploads-${groupBy}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const isBusy = Boolean(isLoading) || data === undefined;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white/90 backdrop-blur-xl border border-gray-200 rounded-2xl p-3 sm:p-5 shadow-lg"
    >
      {/* Header with Export Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
        {/* Group By Tabs */}
        <div className="inline-flex items-center rounded-xl bg-white/80 border border-gray-200 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => onGroupByChange('date')}
            disabled={isBusy}
            className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm rounded-lg transition-all ${isBusy ? 'opacity-60 cursor-not-allowed' : ''} ${
              groupBy === 'date'
                ? 'bg-[#103A6D] text-white shadow'
                : 'text-[#103A6D] hover:bg-blue-50'
            }`}
          >
            Daily
          </button>
          <button
            type="button"
            onClick={() => onGroupByChange('uploader')}
            disabled={isBusy}
            className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm rounded-lg transition-all ${isBusy ? 'opacity-60 cursor-not-allowed' : ''} ${
              groupBy === 'uploader'
                ? 'bg-[#103A6D] text-white shadow'
                : 'text-[#103A6D] hover:bg-blue-50'
            }`}
          >
            Uploader
          </button>
        </div>
        
        {/* Export Button */}
        <button
          onClick={handleExportCSV}
          disabled={isBusy}
          className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-1.5 text-xs sm:text-sm rounded-lg shadow-md transition-all w-full sm:w-auto ${
            isBusy
              ? 'bg-[#103A6D]/60 text-white/80 cursor-not-allowed'
              : 'bg-[#103A6D] text-white hover:shadow-lg hover:bg-[#103A6D]/90'
          }`}
        >
          <Download className="size-3.5 sm:size-4" />
          Export
        </button>
      </div>

      {/* Chart */}
      <div className="relative" style={{ height: chartHeight }}>
        {isBusy ? (
          <div className="absolute inset-0 animate-pulse flex flex-col justify-end">
            <div className="flex items-end gap-2 h-full pt-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-1 bg-gray-200/80 rounded-t"
                  style={{ height: `${20 + (i % 5) * 12}%` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 24, right: 12, left: 0, bottom: 4 }}
            >
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#103A6D" stopOpacity={1}/>
                  <stop offset="100%" stopColor="#5ba8e0" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#103A6D', fontSize: 12, fontWeight: 500 }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#103A6D', fontSize: 12 }}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(16, 58, 109, 0.1)' }}
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.98)', 
                  border: '1px solid #103A6D20',
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(16, 58, 109, 0.15)',
                  padding: '8px 12px'
                }}
                labelStyle={{ color: '#103A6D', fontWeight: 600, marginBottom: '4px', fontSize: '12px' }}
                itemStyle={{ color: '#103A6D', fontSize: '12px' }}
              />
              <Bar 
                dataKey="value" 
                radius={[8, 8, 0, 0]} 
                name="Uploads"
                label={{ 
                  position: 'top', 
                  offset: 8,
                  fill: '#103A6D', 
                  fontSize: 12, 
                  fontWeight: 600 
                }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill="url(#barGradient)" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
