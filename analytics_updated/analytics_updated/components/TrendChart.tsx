import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';
import { Calendar, Clock, CalendarDays, TrendingUp, Users, CheckCircle, Activity } from 'lucide-react';
import { useState } from 'react';

// Hourly data (24 hours)
const hourlyData = [
  { time: '00:00', outreached: 2, educated: 1, appointments: 0, completed: 0 },
  { time: '01:00', outreached: 1, educated: 1, appointments: 0, completed: 0 },
  { time: '02:00', outreached: 0, educated: 0, appointments: 0, completed: 0 },
  { time: '03:00', outreached: 0, educated: 0, appointments: 0, completed: 0 },
  { time: '04:00', outreached: 1, educated: 0, appointments: 0, completed: 0 },
  { time: '05:00', outreached: 3, educated: 2, appointments: 0, completed: 0 },
  { time: '06:00', outreached: 5, educated: 4, appointments: 1, completed: 0 },
  { time: '07:00', outreached: 8, educated: 6, appointments: 2, completed: 1 },
  { time: '08:00', outreached: 12, educated: 10, apartments: 3, completed: 1 },
  { time: '09:00', outreached: 18, educated: 15, appointments: 5, completed: 2 },
  { time: '10:00', outreached: 25, educated: 20, appointments: 8, completed: 3 },
  { time: '11:00', outreached: 30, educated: 24, appointments: 10, completed: 4 },
  { time: '12:00', outreached: 28, educated: 22, appointments: 9, completed: 3 },
  { time: '13:00', outreached: 22, educated: 18, appointments: 7, completed: 3 },
  { time: '14:00', outreached: 26, educated: 21, appointments: 9, completed: 4 },
  { time: '15:00', outreached: 32, educated: 26, appointments: 11, completed: 5 },
  { time: '16:00', outreached: 35, educated: 28, appointments: 12, completed: 6 },
  { time: '17:00', outreached: 30, educated: 24, appointments: 10, completed: 5 },
  { time: '18:00', outreached: 24, educated: 19, appointments: 8, completed: 4 },
  { time: '19:00', outreached: 18, educated: 14, appointments: 6, completed: 2 },
  { time: '20:00', outreached: 12, educated: 9, appointments: 4, completed: 2 },
  { time: '21:00', outreached: 8, educated: 6, appointments: 2, completed: 1 },
  { time: '22:00', outreached: 5, educated: 4, appointments: 1, completed: 0 },
  { time: '23:00', outreached: 3, educated: 2, appointments: 1, completed: 0 },
];

// Daily data (30 days)
const dailyData = [
  { day: 'Day 1', outreached: 145, educated: 120, appointments: 45, completed: 18 },
  { day: 'Day 2', outreached: 152, educated: 125, appointments: 48, completed: 20 },
  { day: 'Day 3', outreached: 138, educated: 115, appointments: 42, completed: 16 },
  { day: 'Day 4', outreached: 165, educated: 135, appointments: 52, completed: 22 },
  { day: 'Day 5', outreached: 158, educated: 130, appointments: 50, completed: 21 },
  { day: 'Day 6', outreached: 142, educated: 118, appointments: 44, completed: 17 },
  { day: 'Day 7', outreached: 148, educated: 122, appointments: 46, completed: 19 },
  { day: 'Day 8', outreached: 170, educated: 140, appointments: 55, completed: 24 },
  { day: 'Day 9', outreached: 162, educated: 133, appointments: 51, completed: 22 },
  { day: 'Day 10', outreached: 155, educated: 128, appointments: 49, completed: 20 },
  { day: 'Day 11', outreached: 168, educated: 138, appointments: 53, completed: 23 },
  { day: 'Day 12', outreached: 175, educated: 145, appointments: 57, completed: 25 },
  { day: 'Day 13', outreached: 160, educated: 132, appointments: 50, completed: 21 },
  { day: 'Day 14', outreached: 150, educated: 124, appointments: 47, completed: 19 },
  { day: 'Day 15', outreached: 172, educated: 142, appointments: 56, completed: 24 },
  { day: 'Day 16', outreached: 165, educated: 136, appointments: 52, completed: 22 },
  { day: 'Day 17', outreached: 158, educated: 130, appointments: 50, completed: 21 },
  { day: 'Day 18', outreached: 180, educated: 148, appointments: 59, completed: 26 },
  { day: 'Day 19', outreached: 168, educated: 138, appointments: 54, completed: 23 },
  { day: 'Day 20', outreached: 162, educated: 134, appointments: 51, completed: 22 },
  { day: 'Day 21', outreached: 175, educated: 144, appointments: 57, completed: 25 },
  { day: 'Day 22', outreached: 170, educated: 140, appointments: 55, completed: 24 },
  { day: 'Day 23', outreached: 155, educated: 128, appointments: 49, completed: 20 },
  { day: 'Day 24', outreached: 165, educated: 136, appointments: 53, completed: 22 },
  { day: 'Day 25', outreached: 178, educated: 146, appointments: 58, completed: 25 },
  { day: 'Day 26', outreached: 182, educated: 150, appointments: 60, completed: 27 },
  { day: 'Day 27', outreached: 172, educated: 142, appointments: 56, completed: 24 },
  { day: 'Day 28', outreached: 168, educated: 138, appointments: 54, completed: 23 },
  { day: 'Day 29', outreached: 185, educated: 152, appointments: 61, completed: 28 },
  { day: 'Day 30', outreached: 190, educated: 156, appointments: 63, completed: 29 },
];

// Custom dot component with glow effect
const CustomDot = (props: any) => {
  const { cx, cy, dataKey } = props;
  
  const colors = {
    outreached: { fill: '#103A6D', glow: 'rgba(16, 58, 109, 0.4)' },
    educated: { fill: '#2370b8', glow: 'rgba(35, 112, 184, 0.4)' },
    appointments: { fill: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' },
    completed: { fill: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' }
  };

  const color = colors[dataKey as keyof typeof colors];
  
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={8}
        fill={color.glow}
        className="animate-pulse"
      />
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill={color.fill}
        stroke="#fff"
        strokeWidth={2}
        className="cursor-pointer transition-all duration-200 hover:r-7"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}
      />
    </g>
  );
};

// Custom tooltip
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-white via-white to-blue-50/30 backdrop-blur-xl border-2 border-white/60 rounded-2xl shadow-2xl p-5 min-w-[220px]"
        style={{ boxShadow: '0 20px 60px rgba(16, 58, 109, 0.25)' }}
      >
        <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-gradient-to-r from-[#103A6D] to-[#2370b8]">
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-[#103A6D] to-[#2370b8] animate-pulse" />
          <p className="text-sm font-bold text-[#103A6D]">{label}</p>
        </div>
        <div className="space-y-3">
          {payload.map((entry: any, index: number) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between gap-4 p-2 rounded-lg hover:bg-blue-50/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full shadow-md" 
                  style={{ 
                    backgroundColor: entry.color,
                    boxShadow: `0 0 8px ${entry.color}40`
                  }}
                />
                <span className="text-xs font-semibold text-[#103A6D]/80">{entry.name}</span>
              </div>
              <span className="text-sm font-bold text-[#103A6D] px-2 py-0.5 bg-blue-50 rounded-md">{entry.value}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    );
  }
  return null;
};

export function TrendChart() {
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2026-01-03');
  const [viewMode, setViewMode] = useState<'hourly' | 'daily'>('daily');

  const chartData = viewMode === 'hourly' ? hourlyData : dailyData;
  const xAxisKey = viewMode === 'hourly' ? 'time' : 'day';

  // Calculate summary stats
  const totals = chartData.reduce((acc, item) => ({
    outreached: acc.outreached + item.outreached,
    educated: acc.educated + item.educated,
    appointments: acc.appointments + item.appointments,
    completed: acc.completed + item.completed,
  }), { outreached: 0, educated: 0, appointments: 0, completed: 0 });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="bg-gradient-to-br from-white via-blue-50/20 to-white backdrop-blur-xl border border-white/60 rounded-3xl p-6 shadow-2xl"
      style={{ boxShadow: '0 20px 60px rgba(16, 58, 109, 0.15)' }}
    >
      {/* Header with Title and Controls */}
      <div className="flex flex-col gap-5 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-[#103A6D] to-[#2370b8] rounded-2xl shadow-lg">
              <Activity className="size-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-[#103A6D] mb-1">Performance Trend</h3>
              <p className="text-sm text-[#103A6D]/70">
                {viewMode === 'hourly' ? 'Hourly breakdown analysis' : 'Daily performance overview'}
              </p>
            </div>
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-gradient-to-br from-white to-blue-50/50 rounded-xl p-1.5 shadow-lg border border-white/60">
            <button
              onClick={() => setViewMode('hourly')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                viewMode === 'hourly'
                  ? 'bg-gradient-to-r from-[#103A6D] to-[#2370b8] text-white shadow-lg scale-105'
                  : 'text-[#103A6D]/70 hover:bg-white/80 hover:text-[#103A6D]'
              }`}
            >
              <Clock className="size-4" />
              Hourly
            </button>
            <button
              onClick={() => setViewMode('daily')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${
                viewMode === 'daily'
                  ? 'bg-gradient-to-r from-[#103A6D] to-[#2370b8] text-white shadow-lg scale-105'
                  : 'text-[#103A6D]/70 hover:bg-white/80 hover:text-[#103A6D]'
              }`}
            >
              <CalendarDays className="size-4" />
              Daily
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <Users className="size-4 text-blue-100" />
              <p className="text-xs font-semibold text-blue-100">Outreached</p>
            </div>
            <p className="text-2xl font-bold text-white">{totals.outreached.toLocaleString()}</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="size-4 text-indigo-100" />
              <p className="text-xs font-semibold text-indigo-100">Educated</p>
            </div>
            <p className="text-2xl font-bold text-white">{totals.educated.toLocaleString()}</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="size-4 text-emerald-100" />
              <p className="text-xs font-semibold text-emerald-100">Appointments</p>
            </div>
            <p className="text-2xl font-bold text-white">{totals.appointments.toLocaleString()}</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl p-4 shadow-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="size-4 text-amber-100" />
              <p className="text-xs font-semibold text-amber-100">Completed</p>
            </div>
            <p className="text-2xl font-bold text-white">{totals.completed.toLocaleString()}</p>
          </motion.div>
        </div>

        {/* Date Range Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur-sm border border-[#103A6D]/10 rounded-xl shadow-md flex-1 sm:flex-initial">
            <Calendar className="size-5 text-[#103A6D]" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-sm font-medium text-[#103A6D] outline-none flex-1 sm:w-[120px]"
            />
            <span className="text-[#103A6D]/50 text-sm font-semibold">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-sm font-medium text-[#103A6D] outline-none flex-1 sm:w-[120px]"
            />
          </div>
          
          <button
            onClick={() => {
              console.log('Applying filters:', { startDate, endDate, viewMode });
            }}
            className="px-6 py-3 bg-gradient-to-r from-[#103A6D] to-[#2370b8] text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            Apply Filter
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-4 border border-white/60 shadow-inner">
        <ResponsiveContainer width="100%" height={320} className="sm:!h-[420px]">
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="gradientOutreached" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#103A6D" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#103A6D" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="gradientEducated" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2370b8" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#2370b8" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="gradientAppointments" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="gradientCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeOpacity={0.5} vertical={false} />
            <XAxis 
              dataKey={xAxisKey}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#103A6D', fontSize: 11, fontWeight: 600 }}
              angle={viewMode === 'daily' ? -45 : 0}
              textAnchor={viewMode === 'daily' ? 'end' : 'middle'}
              height={viewMode === 'daily' ? 80 : 30}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#103A6D', fontSize: 11, fontWeight: 600 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
              formatter={(value) => <span className="text-sm font-bold text-[#103A6D]">{value}</span>}
            />
            
            {/* Area 1: Patients Outreached */}
            <Area
              type="monotone"
              dataKey="outreached"
              stroke="#103A6D"
              strokeWidth={3}
              fill="url(#gradientOutreached)"
              dot={<CustomDot />}
              activeDot={{ r: 8, strokeWidth: 3, fill: '#103A6D' }}
              name="Patients Outreached"
            />
            
            {/* Area 2: Patients Educated */}
            <Area
              type="monotone"
              dataKey="educated"
              stroke="#2370b8"
              strokeWidth={3}
              fill="url(#gradientEducated)"
              dot={<CustomDot />}
              activeDot={{ r: 8, strokeWidth: 3, fill: '#2370b8' }}
              name="Patients Educated"
            />
            
            {/* Area 3: Appointments */}
            <Area
              type="monotone"
              dataKey="appointments"
              stroke="#10b981"
              strokeWidth={3}
              fill="url(#gradientAppointments)"
              dot={<CustomDot />}
              activeDot={{ r: 8, strokeWidth: 3, fill: '#10b981' }}
              name="Appointments"
            />
            
            {/* Area 4: Completed */}
            <Area
              type="monotone"
              dataKey="completed"
              stroke="#f59e0b"
              strokeWidth={3}
              fill="url(#gradientCompleted)"
              dot={<CustomDot />}
              activeDot={{ r: 8, strokeWidth: 3, fill: '#f59e0b' }}
              name="Completed"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
