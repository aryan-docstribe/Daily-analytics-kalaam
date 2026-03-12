import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Building2, UserCircle, ArrowUpDown, ArrowUp, ArrowDown, Hotel } from 'lucide-react';
import { useState } from 'react';

interface OverviewStat {
  label: string;
  value: number;
  suffix?: string;
}

interface DateLevelData {
  date: string;
  opd: number;
  ipdAdvised: number;
  ipConverted: number;
  opToIpAdvisedRate: number;
  opToIpConvRate: number;
  adviseToConvRate: number;
}

interface DepartmentLevelData {
  department: string;
  opd: number;
  ipdAdvised: number;
  ipConverted: number;
  opToIpAdvisedRate: number;
  opToIpConvRate: number;
  adviseToConvRate: number;
}

interface DoctorLevelData {
  doctor: string;
  department: string;
  opd: number;
  ipdAdvised: number;
  ipConverted: number;
  opToIpAdvisedRate: number;
  opToIpConvRate: number;
  adviseToConvRate: number;
}

const overviewStats: OverviewStat[] = [
  { label: 'Total OPD', value: 1247 },
  { label: 'Total IPD Advised', value: 312 },
  { label: 'Total IP Converted', value: 234 },
  { label: 'OP to IP Advised Rate', value: 25, suffix: '%' },
  { label: 'OP to IP Conv. Rate', value: 19, suffix: '%' },
  { label: 'IP Advise to IP Conv. Rate', value: 75, suffix: '%' },
];

const dateLevelData: DateLevelData[] = [
  { date: 'Jan 7, 2026', opd: 45, ipdAdvised: 12, ipConverted: 9, opToIpAdvisedRate: 27, opToIpConvRate: 20, adviseToConvRate: 75 },
  { date: 'Jan 6, 2026', opd: 41, ipdAdvised: 10, ipConverted: 8, opToIpAdvisedRate: 24, opToIpConvRate: 20, adviseToConvRate: 80 },
  { date: 'Jan 5, 2026', opd: 43, ipdAdvised: 11, ipConverted: 9, opToIpAdvisedRate: 26, opToIpConvRate: 21, adviseToConvRate: 82 },
  { date: 'Jan 4, 2026', opd: 39, ipdAdvised: 9, ipConverted: 7, opToIpAdvisedRate: 23, opToIpConvRate: 18, adviseToConvRate: 78 },
  { date: 'Jan 3, 2026', opd: 44, ipdAdvised: 12, ipConverted: 9, opToIpAdvisedRate: 27, opToIpConvRate: 20, adviseToConvRate: 75 },
  { date: 'Jan 2, 2026', opd: 42, ipdAdvised: 11, ipConverted: 8, opToIpAdvisedRate: 26, opToIpConvRate: 19, adviseToConvRate: 73 },
  { date: 'Jan 1, 2026', opd: 40, ipdAdvised: 10, ipConverted: 7, opToIpAdvisedRate: 25, opToIpConvRate: 18, adviseToConvRate: 70 },
  // Extended sample data for better trend visualization
  { date: 'Dec 31, 2025', opd: 38, ipdAdvised: 9, ipConverted: 7, opToIpAdvisedRate: 24, opToIpConvRate: 18, adviseToConvRate: 78 },
  { date: 'Dec 30, 2025', opd: 42, ipdAdvised: 11, ipConverted: 8, opToIpAdvisedRate: 26, opToIpConvRate: 19, adviseToConvRate: 73 },
  { date: 'Dec 29, 2025', opd: 37, ipdAdvised: 8, ipConverted: 6, opToIpAdvisedRate: 22, opToIpConvRate: 16, adviseToConvRate: 75 },
  { date: 'Dec 28, 2025', opd: 40, ipdAdvised: 10, ipConverted: 8, opToIpAdvisedRate: 25, opToIpConvRate: 20, adviseToConvRate: 80 },
  { date: 'Dec 27, 2025', opd: 44, ipdAdvised: 12, ipConverted: 9, opToIpAdvisedRate: 27, opToIpConvRate: 20, adviseToConvRate: 75 },
  { date: 'Dec 26, 2025', opd: 41, ipdAdvised: 10, ipConverted: 7, opToIpAdvisedRate: 24, opToIpConvRate: 17, adviseToConvRate: 70 },
  { date: 'Dec 25, 2025', opd: 35, ipdAdvised: 8, ipConverted: 6, opToIpAdvisedRate: 23, opToIpConvRate: 17, adviseToConvRate: 75 },
];

const departmentLevelData: DepartmentLevelData[] = [
  { department: 'Cardiology', opd: 156, ipdAdvised: 58, ipConverted: 42, opToIpAdvisedRate: 37, opToIpConvRate: 27, adviseToConvRate: 72 },
  { department: 'Orthopedics', opd: 142, ipdAdvised: 51, ipConverted: 38, opToIpAdvisedRate: 36, opToIpConvRate: 27, adviseToConvRate: 75 },
  { department: 'Obstetrics & Gynecology', opd: 128, ipdAdvised: 44, ipConverted: 32, opToIpAdvisedRate: 34, opToIpConvRate: 25, adviseToConvRate: 73 },
  { department: 'Neurology', opd: 134, ipdAdvised: 47, ipConverted: 35, opToIpAdvisedRate: 35, opToIpConvRate: 26, adviseToConvRate: 74 },
  { department: 'Gastroenterology', opd: 118, ipdAdvised: 38, ipConverted: 28, opToIpAdvisedRate: 32, opToIpConvRate: 24, adviseToConvRate: 74 },
  { department: 'Pulmonology', opd: 125, ipdAdvised: 42, ipConverted: 31, opToIpAdvisedRate: 34, opToIpConvRate: 25, adviseToConvRate: 74 },
  { department: 'General Medicine', opd: 189, ipdAdvised: 32, ipConverted: 28, opToIpAdvisedRate: 17, opToIpConvRate: 15, adviseToConvRate: 88 },
];

const doctorLevelData: DoctorLevelData[] = [
  { doctor: 'Dr. Sarah Johnson', department: 'Cardiology', opd: 156, ipdAdvised: 58, ipConverted: 42, opToIpAdvisedRate: 37, opToIpConvRate: 27, adviseToConvRate: 72 },
  { doctor: 'Dr. Michael Chen', department: 'Orthopedics', opd: 142, ipdAdvised: 51, ipConverted: 38, opToIpAdvisedRate: 36, opToIpConvRate: 27, adviseToConvRate: 75 },
  { doctor: 'Dr. Emily Rodriguez', department: 'Obstetrics & Gynecology', opd: 128, ipdAdvised: 44, ipConverted: 32, opToIpAdvisedRate: 34, opToIpConvRate: 25, adviseToConvRate: 73 },
  { doctor: 'Dr. David Kim', department: 'Neurology', opd: 134, ipdAdvised: 47, ipConverted: 35, opToIpAdvisedRate: 35, opToIpConvRate: 26, adviseToConvRate: 74 },
  { doctor: 'Dr. Jennifer Walsh', department: 'Gastroenterology', opd: 118, ipdAdvised: 38, ipConverted: 28, opToIpAdvisedRate: 32, opToIpConvRate: 24, adviseToConvRate: 74 },
  { doctor: 'Dr. Robert Martinez', department: 'Pulmonology', opd: 125, ipdAdvised: 42, ipConverted: 31, opToIpAdvisedRate: 34, opToIpConvRate: 25, adviseToConvRate: 74 },
  { doctor: 'Dr. Lisa Anderson', department: 'General Medicine', opd: 189, ipdAdvised: 32, ipConverted: 28, opToIpAdvisedRate: 17, opToIpConvRate: 15, adviseToConvRate: 88 },
];

type ViewLevel = 'date' | 'department' | 'doctor';

// Calculate min/max for each rate column dynamically based on view level
const getColumnStatsForView = (data: any[], field: string) => {
  const values = data.map(d => d[field]);
  return {
    min: Math.min(...values),
    max: Math.max(...values)
  };
};

const getConversionColorByRange = (percentage: number, min: number, max: number) => {
  const range = max - min;
  if (range === 0) return 'bg-[#103A6D] text-white'; // All values are the same
  
  const position = (percentage - min) / range;
  
  if (position >= 0.8) return 'bg-[#0d3156] text-white';
  if (position >= 0.6) return 'bg-[#103A6D] text-white';
  if (position >= 0.4) return 'bg-[#1a5a9d] text-white';
  if (position >= 0.2) return 'bg-[#2570bd] text-white';
  return 'bg-[#5199e0] text-white';
};

// Helper function to parse date strings
const parseDate = (dateStr: string): Date => {
  return new Date(dateStr);
};

// Helper function to get day of week name
const getDayOfWeek = (dateStr: string): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const date = parseDate(dateStr);
  return days[date.getDay()];
};

// Helper function to get week identifier
const getWeekIdentifier = (dateStr: string): string => {
  const date = parseDate(dateStr);
  const year = date.getFullYear();
  const firstDayOfYear = new Date(year, 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  return `Week ${weekNumber}, ${year}`;
};

// Helper function to get month identifier
const getMonthIdentifier = (dateStr: string): string => {
  const date = parseDate(dateStr);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
};

// Helper function to get year identifier
const getYearIdentifier = (dateStr: string): string => {
  const date = parseDate(dateStr);
  return `${date.getFullYear()}`;
};

// Aggregate date data based on trend level
const aggregateDateData = (data: DateLevelData[], aggregationType: 'day' | 'week' | 'month' | 'year' | 'dayofweek'): DateLevelData[] => {
  if (aggregationType === 'day') {
    return data; // Return as is for daily view
  }

  const aggregated = new Map<string, {
    opd: number;
    ipdAdvised: number;
    ipConverted: number;
  }>();

  // Group data
  data.forEach(row => {
    let key: string;
    switch (aggregationType) {
      case 'dayofweek':
        key = getDayOfWeek(row.date);
        break;
      case 'week':
        key = getWeekIdentifier(row.date);
        break;
      case 'month':
        key = getMonthIdentifier(row.date);
        break;
      case 'year':
        key = getYearIdentifier(row.date);
        break;
      default:
        key = row.date;
    }

    if (!aggregated.has(key)) {
      aggregated.set(key, {
        opd: 0,
        ipdAdvised: 0,
        ipConverted: 0,
      });
    }

    const entry = aggregated.get(key)!;
    entry.opd += row.opd;
    entry.ipdAdvised += row.ipdAdvised;
    entry.ipConverted += row.ipConverted;
  });

  // Convert to array and calculate rates
  const result: DateLevelData[] = Array.from(aggregated.entries()).map(([key, values]) => {
    const opToIpAdvisedRate = values.opd > 0 ? Math.round((values.ipdAdvised / values.opd) * 100) : 0;
    const opToIpConvRate = values.opd > 0 ? Math.round((values.ipConverted / values.opd) * 100) : 0;
    const adviseToConvRate = values.ipdAdvised > 0 ? Math.round((values.ipConverted / values.ipdAdvised) * 100) : 0;

    return {
      date: key,
      opd: values.opd,
      ipdAdvised: values.ipdAdvised,
      ipConverted: values.ipConverted,
      opToIpAdvisedRate,
      opToIpConvRate,
      adviseToConvRate,
    };
  });

  // Sort for day of week
  if (aggregationType === 'dayofweek') {
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    result.sort((a, b) => dayOrder.indexOf(a.date) - dayOrder.indexOf(b.date));
  }

  return result;
};

export function OPtoIPConversion() {
  const [viewLevel, setViewLevel] = useState<ViewLevel>('date');
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [dateAggregation, setDateAggregation] = useState<'day' | 'week' | 'month' | 'year' | 'dayofweek'>('day');
  const [selectedUnit, setSelectedUnit] = useState('all');

  // Get current data based on view level and apply aggregation for date view
  let currentDataRaw: any[];
  if (viewLevel === 'date') {
    currentDataRaw = aggregateDateData(dateLevelData, dateAggregation);
  } else if (viewLevel === 'department') {
    currentDataRaw = departmentLevelData;
  } else {
    currentDataRaw = doctorLevelData;
  }
  
  // Handle sorting
  const handleSort = (column: string) => {
    if (sortColumn === column) {
      // If clicking the same column, toggle direction
      setSortDirection(sortDirection === 'desc' ? 'asc' : 'desc');
    } else {
      // New column, start with descending (highest to lowest)
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  // Sort the data
  const currentData = [...currentDataRaw].sort((a: any, b: any) => {
    // For department and doctor views, default sort by OPD if no column selected
    const column = sortColumn || (viewLevel !== 'date' ? 'opd' : null);
    
    if (!column) return 0;
    
    const aVal = a[column];
    const bVal = b[column];
    
    if (sortDirection === 'desc') {
      return bVal - aVal; // Highest to lowest
    } else {
      return aVal - bVal; // Lowest to highest
    }
  });
  
  // Calculate column stats for current view
  const opToIpAdvisedStats = getColumnStatsForView(currentData, 'opToIpAdvisedRate');
  const opToIpConvStats = getColumnStatsForView(currentData, 'opToIpConvRate');
  const adviseToConvStats = getColumnStatsForView(currentData, 'adviseToConvRate');

  // Reset sort when view level changes
  const handleViewChange = (view: ViewLevel) => {
    setViewLevel(view);
    setSortColumn(null);
    setSortDirection('desc');
  };

  // Render sort icon
  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="size-3.5 ml-1 opacity-40" />;
    }
    return sortDirection === 'desc' ? (
      <ArrowDown className="size-3.5 ml-1" />
    ) : (
      <ArrowUp className="size-3.5 ml-1" />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-gray-200/50 shadow-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-bold text-[#103A6D]">OP to IP Conversion Rates</h3>
        <div className="flex items-center gap-1 sm:gap-2 bg-blue-50/50 rounded-lg p-1">
          <button
            onClick={() => handleViewChange('date')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm rounded-md transition-all ${
              viewLevel === 'date'
                ? 'bg-[#103A6D] text-white shadow-sm'
                : 'text-[#103A6D]/60 hover:text-[#103A6D]'
            }`}
          >
            <Calendar className="size-3 sm:size-3.5" />
            <span className="hidden sm:inline">Date</span>
          </button>
          <button
            onClick={() => handleViewChange('department')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm rounded-md transition-all ${
              viewLevel === 'department'
                ? 'bg-[#103A6D] text-white shadow-sm'
                : 'text-[#103A6D]/60 hover:text-[#103A6D]'
            }`}
          >
            <Building2 className="size-3 sm:size-3.5" />
            <span className="hidden sm:inline">Department</span>
          </button>
          <button
            onClick={() => handleViewChange('doctor')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm rounded-md transition-all ${
              viewLevel === 'doctor'
                ? 'bg-[#103A6D] text-white shadow-sm'
                : 'text-[#103A6D]/60 hover:text-[#103A6D]'
            }`}
          >
            <UserCircle className="size-3 sm:size-3.5" />
            <span className="hidden sm:inline">Doctor</span>
          </button>
        </div>
      </div>

      {/* Unit Filter */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="flex items-center gap-2 mb-4"
      >
        <span className="text-xs text-[#103A6D]/60">Filter by Unit:</span>
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg px-3 py-1.5">
          <Hotel className="size-3.5 text-[#103A6D]" />
          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none"
          >
            <option value="all">All Units</option>
            <option value="ipd">IPD</option>
            <option value="opd">OPD</option>
            <option value="labs">Labs</option>
            <option value="radiology">Radiology</option>
            <option value="pharmacy">Pharmacy</option>
            <option value="obstetrics">Obstetrics</option>
          </select>
        </div>
      </motion.div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
        {overviewStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 + index * 0.05 }}
            className="bg-gradient-to-br from-blue-50/50 to-transparent border border-gray-200/50 rounded-xl p-3 sm:p-4"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="text-xs text-[#103A6D]/60">{stat.label}</div>
              <TrendingUp className="size-3.5 sm:size-4 text-[#103A6D]/40" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#103A6D]">
              {stat.value.toLocaleString()}
              {stat.suffix && <span className="text-base sm:text-lg ml-0.5">{stat.suffix}</span>}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Date Aggregation Selector - Only show when Date view is selected */}
      {viewLevel === 'date' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex items-center gap-2 mb-4"
        >
          <span className="text-xs text-[#103A6D]/60">Trend Level:</span>
          <div className="flex items-center gap-1 bg-blue-50/50 rounded-lg p-1">
            <button
              onClick={() => setDateAggregation('day')}
              className={`px-2 sm:px-3 py-1 text-xs rounded-md transition-all ${
                dateAggregation === 'day'
                  ? 'bg-[#103A6D] text-white shadow-sm'
                  : 'text-[#103A6D]/60 hover:text-[#103A6D]'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => setDateAggregation('dayofweek')}
              className={`px-2 sm:px-3 py-1 text-xs rounded-md transition-all ${
                dateAggregation === 'dayofweek'
                  ? 'bg-[#103A6D] text-white shadow-sm'
                  : 'text-[#103A6D]/60 hover:text-[#103A6D]'
              }`}
            >
              Day of Week
            </button>
            <button
              onClick={() => setDateAggregation('week')}
              className={`px-2 sm:px-3 py-1 text-xs rounded-md transition-all ${
                dateAggregation === 'week'
                  ? 'bg-[#103A6D] text-white shadow-sm'
                  : 'text-[#103A6D]/60 hover:text-[#103A6D]'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setDateAggregation('month')}
              className={`px-2 sm:px-3 py-1 text-xs rounded-md transition-all ${
                dateAggregation === 'month'
                  ? 'bg-[#103A6D] text-white shadow-sm'
                  : 'text-[#103A6D]/60 hover:text-[#103A6D]'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setDateAggregation('year')}
              className={`px-2 sm:px-3 py-1 text-xs rounded-md transition-all ${
                dateAggregation === 'year'
                  ? 'bg-[#103A6D] text-white shadow-sm'
                  : 'text-[#103A6D]/60 hover:text-[#103A6D]'
              }`}
            >
              Yearly
            </button>
          </div>
        </motion.div>
      )}

      {/* Data Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-br from-blue-50/30 to-transparent border border-gray-200/50 rounded-xl overflow-hidden"
      >
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-blue-50/50 border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-[#103A6D]/70 py-3 px-4">
                  {viewLevel === 'date' && 'Date'}
                  {viewLevel === 'department' && 'Department'}
                  {viewLevel === 'doctor' && 'Doctor / Department'}
                </th>
                <th 
                  onClick={() => handleSort('opd')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    Total OPD
                    <SortIcon column="opd" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('ipdAdvised')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    IPD Advised
                    <SortIcon column="ipdAdvised" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('ipConverted')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    IP Converted
                    <SortIcon column="ipConverted" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('opToIpAdvisedRate')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    OP to IP Advised Rate
                    <SortIcon column="opToIpAdvisedRate" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('opToIpConvRate')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    OP to IP Conv. Rate
                    <SortIcon column="opToIpConvRate" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort('adviseToConvRate')}
                  className="text-center text-xs font-semibold text-[#103A6D]/70 py-3 px-4 cursor-pointer hover:bg-blue-100/50 transition-colors"
                >
                  <div className="inline-flex items-center justify-center">
                    IP Advise to Conv. Rate
                    <SortIcon column="adviseToConvRate" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((row: any, index: number) => (
                <motion.tr
                  key={viewLevel === 'date' ? row.date : viewLevel === 'department' ? row.department : row.doctor}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.03 }}
                  className="border-b border-gray-100 hover:bg-blue-50/30 transition-colors"
                >
                  {viewLevel === 'date' && (
                    <td className="py-3 px-4 text-sm text-[#103A6D] font-medium">{row.date}</td>
                  )}
                  {viewLevel === 'department' && (
                    <td className="py-3 px-4 text-sm text-[#103A6D] font-medium">{row.department}</td>
                  )}
                  {viewLevel === 'doctor' && (
                    <td className="py-3 px-4">
                      <div>
                        <div className="text-sm font-medium text-[#103A6D]">{row.doctor}</div>
                        <div className="text-xs text-[#103A6D]/60">{row.department}</div>
                      </div>
                    </td>
                  )}
                  <td className="py-3 px-4 text-center text-sm text-[#103A6D]">{row.opd}</td>
                  <td className="py-3 px-4 text-center text-sm text-[#103A6D]">{row.ipdAdvised}</td>
                  <td className="py-3 px-4 text-center text-sm text-[#103A6D]">{row.ipConverted}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(row.opToIpAdvisedRate, opToIpAdvisedStats.min, opToIpAdvisedStats.max)}`}>
                      {row.opToIpAdvisedRate}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(row.opToIpConvRate, opToIpConvStats.min, opToIpConvStats.max)}`}>
                      {row.opToIpConvRate}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(row.adviseToConvRate, adviseToConvStats.min, adviseToConvStats.max)}`}>
                      {row.adviseToConvRate}%
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile/Tablet Cards */}
        <div className="lg:hidden p-4 space-y-3">
          {viewLevel === 'date' && currentData.map((row, index) => (
            <motion.div
              key={row.date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.03 }}
              className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-gray-200/50"
            >
              <div className="font-medium text-sm text-[#103A6D] mb-3">{row.date}</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#103A6D]/60">OPD:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.opd}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IPD Advised:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipdAdvised}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IP Converted:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipConverted}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Advised:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpAdvisedRate, opToIpAdvisedStats.min, opToIpAdvisedStats.max)}`}>{row.opToIpAdvisedRate}%</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpConvRate, opToIpConvStats.min, opToIpConvStats.max)}`}>{row.opToIpConvRate}%</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[#103A6D]/60">Advise to Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.adviseToConvRate, adviseToConvStats.min, adviseToConvStats.max)}`}>{row.adviseToConvRate}%</span>
                </div>
              </div>
            </motion.div>
          ))}

          {viewLevel === 'department' && currentData.map((row, index) => (
            <motion.div
              key={row.department}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.03 }}
              className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-gray-200/50"
            >
              <div className="font-medium text-sm text-[#103A6D] mb-3">{row.department}</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#103A6D]/60">OPD:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.opd}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IPD Advised:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipdAdvised}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IP Converted:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipConverted}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Advised:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpAdvisedRate, opToIpAdvisedStats.min, opToIpAdvisedStats.max)}`}>{row.opToIpAdvisedRate}%</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpConvRate, opToIpConvStats.min, opToIpConvStats.max)}`}>{row.opToIpConvRate}%</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[#103A6D]/60">Advise to Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.adviseToConvRate, adviseToConvStats.min, adviseToConvStats.max)}`}>{row.adviseToConvRate}%</span>
                </div>
              </div>
            </motion.div>
          ))}

          {viewLevel === 'doctor' && currentData.map((row, index) => (
            <motion.div
              key={row.doctor}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.03 }}
              className="bg-white/60 backdrop-blur-sm rounded-lg p-3 border border-gray-200/50"
            >
              <div>
                <div className="font-medium text-sm text-[#103A6D]">{row.doctor}</div>
                <div className="text-xs text-[#103A6D]/60 mb-3">{row.department}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#103A6D]/60">OPD:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.opd}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IPD Advised:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipdAdvised}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">IP Converted:</span>
                  <span className="ml-1 text-[#103A6D] font-medium">{row.ipConverted}</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Advised:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpAdvisedRate, opToIpAdvisedStats.min, opToIpAdvisedStats.max)}`}>{row.opToIpAdvisedRate}%</span>
                </div>
                <div>
                  <span className="text-[#103A6D]/60">OP to IP Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.opToIpConvRate, opToIpConvStats.min, opToIpConvStats.max)}`}>{row.opToIpConvRate}%</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[#103A6D]/60">Advise to Conv.:</span>
                  <span className={`ml-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getConversionColorByRange(row.adviseToConvRate, adviseToConvStats.min, adviseToConvStats.max)}`}>{row.adviseToConvRate}%</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}