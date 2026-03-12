import { motion } from 'framer-motion';
import { UserCircle, Eye, Filter, Building2, Hotel } from 'lucide-react';
import { useState } from 'react';

interface DoctorData {
  name: string;
  department: string;
  opdPrescriptions: number;
  ipConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  obstetricsConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  radiologyConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  labsConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  followUpsConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  referralsConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
  pharmacyConversion: {
    converted: number;
    advised: number;
    percentage: number;
  };
}

const doctorData: DoctorData[] = [
  {
    name: 'Dr. Sarah Johnson',
    department: 'Cardiology',
    opdPrescriptions: 156,
    ipConversion: { converted: 42, advised: 58, percentage: 72 },
    obstetricsConversion: { converted: 0, advised: 0, percentage: 0 },
    radiologyConversion: { converted: 89, advised: 112, percentage: 79 },
    labsConversion: { converted: 134, advised: 156, percentage: 86 },
    followUpsConversion: { converted: 34, advised: 50, percentage: 68 },
    referralsConversion: { converted: 20, advised: 30, percentage: 67 },
    pharmacyConversion: { converted: 15, advised: 25, percentage: 60 },
  },
  {
    name: 'Dr. Michael Chen',
    department: 'Orthopedics',
    opdPrescriptions: 142,
    ipConversion: { converted: 38, advised: 51, percentage: 75 },
    obstetricsConversion: { converted: 0, advised: 0, percentage: 0 },
    radiologyConversion: { converted: 95, advised: 118, percentage: 81 },
    labsConversion: { converted: 108, advised: 128, percentage: 84 },
    followUpsConversion: { converted: 30, advised: 45, percentage: 67 },
    referralsConversion: { converted: 18, advised: 25, percentage: 72 },
    pharmacyConversion: { converted: 12, advised: 20, percentage: 60 },
  },
  {
    name: 'Dr. Emily Rodriguez',
    department: 'Obstetrics & Gynecology',
    opdPrescriptions: 128,
    ipConversion: { converted: 32, advised: 44, percentage: 73 },
    obstetricsConversion: { converted: 48, advised: 56, percentage: 86 },
    radiologyConversion: { converted: 76, advised: 98, percentage: 78 },
    labsConversion: { converted: 102, advised: 118, percentage: 86 },
    followUpsConversion: { converted: 28, advised: 40, percentage: 70 },
    referralsConversion: { converted: 15, advised: 20, percentage: 75 },
    pharmacyConversion: { converted: 10, advised: 15, percentage: 67 },
  },
];

// Calculate min/max for each column (excluding 0 values for obstetrics)
const getColumnStats = (field: keyof DoctorData) => {
  const values = doctorData
    .map(d => (d[field] as any).percentage)
    .filter(v => v > 0); // Exclude 0 values
  return {
    min: Math.min(...values),
    max: Math.max(...values)
  };
};

const ipStats = getColumnStats('ipConversion');
const obstetricsStats = getColumnStats('obstetricsConversion');
const radiologyStats = getColumnStats('radiologyConversion');
const labsStats = getColumnStats('labsConversion');
const followUpsStats = getColumnStats('followUpsConversion');
const referralsStats = getColumnStats('referralsConversion');
const pharmacyStats = getColumnStats('pharmacyConversion');

const getConversionColorByRange = (percentage: number, min: number, max: number) => {
  if (percentage === 0) return 'bg-gray-200 text-gray-400';
  
  const range = max - min;
  const position = (percentage - min) / range;
  
  if (position >= 0.8) return 'bg-[#0d3156] text-white';
  if (position >= 0.6) return 'bg-[#103A6D] text-white';
  if (position >= 0.4) return 'bg-[#1a5a9d] text-white';
  if (position >= 0.2) return 'bg-[#2570bd] text-white';
  return 'bg-[#5199e0] text-white';
};

export function DoctorPerformance() {
  const [showAll, setShowAll] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedUnit, setSelectedUnit] = useState('all');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-gray-200/50 shadow-xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-bold text-[#103A6D]">
          Actionable Conversion Rates
        </h3>
        <button
          onClick={() => setShowAll(!showAll)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm text-[#103A6D] hover:bg-blue-50 rounded-lg transition-colors"
        >
          {showAll ? (
            <>
              <Filter className="size-3.5 sm:size-4" />
              <span>Show Top 3</span>
            </>
          ) : (
            <>
              <Eye className="size-3.5 sm:size-4" />
              <span>View All</span>
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="flex flex-wrap items-center gap-2 mb-4"
      >
        {/* Doctor Filter */}
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg px-3 py-1.5">
          <UserCircle className="size-3.5 text-[#103A6D]" />
          <select
            value={selectedDoctor}
            onChange={(e) => setSelectedDoctor(e.target.value)}
            className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none"
          >
            <option value="all">All Doctors</option>
            <option value="dr1">Dr. Sarah Johnson</option>
            <option value="dr2">Dr. Michael Chen</option>
            <option value="dr3">Dr. Emily Rodriguez</option>
          </select>
        </div>

        {/* Department Filter */}
        <div className="flex items-center gap-2 bg-white/90 backdrop-blur-xl border border-gray-200 rounded-lg px-3 py-1.5">
          <Building2 className="size-3.5 text-[#103A6D]" />
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="bg-transparent text-xs sm:text-sm text-[#103A6D] outline-none"
          >
            <option value="all">All Departments</option>
            <option value="cardiology">Cardiology</option>
            <option value="orthopedics">Orthopedics</option>
            <option value="obstetrics">Obstetrics & Gynecology</option>
            <option value="neurology">Neurology</option>
            <option value="gastroenterology">Gastroenterology</option>
          </select>
        </div>

        {/* Unit Filter */}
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

      {/* Table - Desktop */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-semibold text-[#103A6D]/70 pb-3 pr-4">Doctor / Department</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">OPD Prescriptions</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">IP Conversion</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Obstetrics Conv.</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Radiology Conv.</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Labs Conv.</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Follow-Ups Conv.</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Referrals Conv.</th>
              <th className="text-center text-xs font-semibold text-[#103A6D]/70 pb-3 px-4">Pharmacy Conv.</th>
            </tr>
          </thead>
          <tbody>
            {doctorData.slice(0, showAll ? undefined : 3).map((doctor, index) => (
              <motion.tr
                key={doctor.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
                className="border-b border-gray-100 hover:bg-blue-50/30 transition-colors"
              >
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-[#103A6D] to-[#2570bd] rounded-full flex items-center justify-center">
                      <UserCircle className="size-6 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[#103A6D]">{doctor.name}</div>
                      <div className="text-xs text-[#103A6D]/60">{doctor.department}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="inline-flex items-center justify-center px-3 py-1 bg-[#103A6D] text-white text-sm font-semibold rounded-full">
                    {doctor.opdPrescriptions}
                  </span>
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.ipConversion.converted} / {doctor.ipConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.ipConversion.percentage, ipStats.min, ipStats.max)}`}>
                      {doctor.ipConversion.percentage}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  {doctor.obstetricsConversion.advised === 0 ? (
                    <span className="text-sm text-gray-400">N/A</span>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm text-[#103A6D]">
                        {doctor.obstetricsConversion.converted} / {doctor.obstetricsConversion.advised}
                      </span>
                      <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.obstetricsConversion.percentage, obstetricsStats.min, obstetricsStats.max)}`}>
                        {doctor.obstetricsConversion.percentage}%
                      </span>
                    </div>
                  )}
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.radiologyConversion.converted} / {doctor.radiologyConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.radiologyConversion.percentage, radiologyStats.min, radiologyStats.max)}`}>
                      {doctor.radiologyConversion.percentage}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.labsConversion.converted} / {doctor.labsConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.labsConversion.percentage, labsStats.min, labsStats.max)}`}>
                      {doctor.labsConversion.percentage}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.followUpsConversion.converted} / {doctor.followUpsConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.followUpsConversion.percentage, followUpsStats.min, followUpsStats.max)}`}>
                      {doctor.followUpsConversion.percentage}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.referralsConversion.converted} / {doctor.referralsConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.referralsConversion.percentage, referralsStats.min, referralsStats.max)}`}>
                      {doctor.referralsConversion.percentage}%
                    </span>
                  </div>
                </td>
                <td className="py-4 px-4 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-[#103A6D]">
                      {doctor.pharmacyConversion.converted} / {doctor.pharmacyConversion.advised}
                    </span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.pharmacyConversion.percentage, pharmacyStats.min, pharmacyStats.max)}`}>
                      {doctor.pharmacyConversion.percentage}%
                    </span>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards - Mobile/Tablet */}
      <div className="lg:hidden space-y-4">
        {doctorData.slice(0, showAll ? undefined : 3).map((doctor, index) => (
          <motion.div
            key={doctor.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.05 }}
            className="bg-gradient-to-br from-blue-50/50 to-transparent border border-gray-200/50 rounded-xl p-4"
          >
            {/* Doctor Info */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200/50">
              <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#103A6D] to-[#2570bd] rounded-full flex items-center justify-center">
                <UserCircle className="size-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-[#103A6D]">{doctor.name}</div>
                <div className="text-xs text-[#103A6D]/60">{doctor.department}</div>
              </div>
              <span className="inline-flex items-center justify-center px-3 py-1.5 bg-[#103A6D] text-white text-sm font-semibold rounded-full">
                {doctor.opdPrescriptions} OPD
              </span>
            </div>

            {/* Conversion Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">IP Conversion</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.ipConversion.converted} / {doctor.ipConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.ipConversion.percentage, ipStats.min, ipStats.max)}`}>
                  {doctor.ipConversion.percentage}%
                </span>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Obstetrics</div>
                {doctor.obstetricsConversion.advised === 0 ? (
                  <div className="text-sm text-gray-400">N/A</div>
                ) : (
                  <>
                    <div className="text-sm text-[#103A6D] font-medium mb-1">
                      {doctor.obstetricsConversion.converted} / {doctor.obstetricsConversion.advised}
                    </div>
                    <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.obstetricsConversion.percentage, obstetricsStats.min, obstetricsStats.max)}`}>
                      {doctor.obstetricsConversion.percentage}%
                    </span>
                  </>
                )}
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Radiology</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.radiologyConversion.converted} / {doctor.radiologyConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.radiologyConversion.percentage, radiologyStats.min, radiologyStats.max)}`}>
                  {doctor.radiologyConversion.percentage}%
                </span>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Labs</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.labsConversion.converted} / {doctor.labsConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.labsConversion.percentage, labsStats.min, labsStats.max)}`}>
                  {doctor.labsConversion.percentage}%
                </span>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Follow-Ups</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.followUpsConversion.converted} / {doctor.followUpsConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.followUpsConversion.percentage, followUpsStats.min, followUpsStats.max)}`}>
                  {doctor.followUpsConversion.percentage}%
                </span>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Referrals</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.referralsConversion.converted} / {doctor.referralsConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.referralsConversion.percentage, referralsStats.min, referralsStats.max)}`}>
                  {doctor.referralsConversion.percentage}%
                </span>
              </div>

              <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3">
                <div className="text-xs text-[#103A6D]/60 mb-1">Pharmacy</div>
                <div className="text-sm text-[#103A6D] font-medium mb-1">
                  {doctor.pharmacyConversion.converted} / {doctor.pharmacyConversion.advised}
                </div>
                <span className={`inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full ${getConversionColorByRange(doctor.pharmacyConversion.percentage, pharmacyStats.min, pharmacyStats.max)}`}>
                  {doctor.pharmacyConversion.percentage}%
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}