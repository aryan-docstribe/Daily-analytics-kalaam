import { motion } from "motion/react";
import {
  Calendar,
  TrendingUp,
  Users,
  Phone,
  CheckCircle,
  Calendar as CalendarCheck,
  Target,
  DollarSign,
  FileText,
  Stethoscope,
  MessageSquare,
  UserCheck,
  UserX,
  PhoneOff,
  ToggleLeft,
  GraduationCap,
} from "lucide-react";
import { useState } from "react";

const outreachData = {
  akin: {
    uniqueOutreached: 300,
    uniqueEducated: 265,
    admissions: {
      outreached: 32,
      educated: 22,
      completed: 3,
      bookings: 10,
      careImpact: 45,
      costHelp: 5,
      insurance: 3,
      doctorDep: 2,
      secondOpinion: 1,
      followUp: 8,
      lost: 4,
      notConnected: 10,
    },
    followUp: {
      outreached: 210,
      educated: 125,
      completed: 4,
      bookings: 31,
      careImpact: 25,
      costHelp: 15,
      insurance: 10,
      doctorDep: 8,
      secondOpinion: 5,
      followUp: 20,
      lost: 30,
      notConnected: 85,
    },
    radiology: {
      outreached: 23,
      educated: 13,
      completed: 7,
      bookings: 4,
      careImpact: 31,
      costHelp: 2,
      insurance: 1,
      doctorDep: 1,
      secondOpinion: 0,
      followUp: 3,
      lost: 2,
      notConnected: 10,
    },
    referral: {
      outreached: 2,
      educated: 1,
      completed: 1,
      bookings: 0,
      careImpact: 0,
      costHelp: 0,
      insurance: 0,
      doctorDep: 0,
      secondOpinion: 0,
      followUp: 1,
      lost: 0,
      notConnected: 1,
    },
  },
  first: {
    uniqueOutreached: 1,
    uniqueEducated: 1,
    admissions: {
      outreached: 1,
      educated: 1,
      completed: 0,
      bookings: 1,
      careImpact: 100,
      costHelp: 0,
      insurance: 0,
      doctorDep: 0,
      secondOpinion: 0,
      followUp: 0,
      lost: 0,
      notConnected: 0,
    },
    followUp: {
      outreached: 0,
      educated: 0,
      completed: 0,
      bookings: 0,
      careImpact: 0,
      costHelp: 0,
      insurance: 0,
      doctorDep: 0,
      secondOpinion: 0,
      followUp: 0,
      lost: 0,
      notConnected: 0,
    },
    radiology: {
      outreached: 0,
      educated: 0,
      completed: 0,
      bookings: 0,
      careImpact: 0,
      costHelp: 0,
      insurance: 0,
      doctorDep: 0,
      secondOpinion: 0,
      followUp: 0,
      lost: 0,
      notConnected: 0,
    },
    referral: {
      outreached: 0,
      educated: 0,
      completed: 0,
      bookings: 0,
      careImpact: 0,
      costHelp: 0,
      insurance: 0,
      doctorDep: 0,
      secondOpinion: 0,
      followUp: 0,
      lost: 0,
      notConnected: 0,
    },
  },
  paras: {
    uniqueOutreached: 120,
    uniqueEducated: 85,
    admissions: {
      outreached: 21,
      educated: 14,
      completed: 1,
      bookings: 2,
      careImpact: 14,
      costHelp: 3,
      insurance: 2,
      doctorDep: 1,
      secondOpinion: 1,
      followUp: 4,
      lost: 2,
      notConnected: 7,
    },
    followUp: {
      outreached: 46,
      educated: 30,
      completed: 2,
      bookings: 6,
      careImpact: 20,
      costHelp: 5,
      insurance: 3,
      doctorDep: 2,
      secondOpinion: 2,
      followUp: 8,
      lost: 4,
      notConnected: 16,
    },
    radiology: {
      outreached: 51,
      educated: 34,
      completed: 2,
      bookings: 6,
      careImpact: 18,
      costHelp: 6,
      insurance: 4,
      doctorDep: 3,
      secondOpinion: 2,
      followUp: 10,
      lost: 5,
      notConnected: 17,
    },
    referral: {
      outreached: 15,
      educated: 10,
      completed: 1,
      bookings: 1,
      careImpact: 10,
      costHelp: 2,
      insurance: 1,
      doctorDep: 1,
      secondOpinion: 1,
      followUp: 3,
      lost: 1,
      notConnected: 5,
    },
  },
};

export function OutreachReportTable() {
  const [viewMode, setViewMode] = useState<
    "total" | "counsellor"
  >("counsellor");

  // Calculate totals
  const totals = {
    uniqueOutreached:
      outreachData.akin.uniqueOutreached +
      outreachData.first.uniqueOutreached +
      outreachData.paras.uniqueOutreached,
    uniqueEducated:
      outreachData.akin.uniqueEducated +
      outreachData.first.uniqueEducated +
      outreachData.paras.uniqueEducated,
    admissions: {
      outreached:
        outreachData.akin.admissions.outreached +
        outreachData.first.admissions.outreached +
        outreachData.paras.admissions.outreached,
      educated:
        outreachData.akin.admissions.educated +
        outreachData.first.admissions.educated +
        outreachData.paras.admissions.educated,
      completed:
        outreachData.akin.admissions.completed +
        outreachData.first.admissions.completed +
        outreachData.paras.admissions.completed,
      bookings:
        outreachData.akin.admissions.bookings +
        outreachData.first.admissions.bookings +
        outreachData.paras.admissions.bookings,
      careImpact: Math.round(
        (outreachData.akin.admissions.careImpact +
          outreachData.first.admissions.careImpact +
          outreachData.paras.admissions.careImpact) /
          3,
      ),
      costHelp:
        outreachData.akin.admissions.costHelp +
        outreachData.first.admissions.costHelp +
        outreachData.paras.admissions.costHelp,
      insurance:
        outreachData.akin.admissions.insurance +
        outreachData.first.admissions.insurance +
        outreachData.paras.admissions.insurance,
      doctorDep:
        outreachData.akin.admissions.doctorDep +
        outreachData.first.admissions.doctorDep +
        outreachData.paras.admissions.doctorDep,
      secondOpinion:
        outreachData.akin.admissions.secondOpinion +
        outreachData.first.admissions.secondOpinion +
        outreachData.paras.admissions.secondOpinion,
      followUp:
        outreachData.akin.admissions.followUp +
        outreachData.first.admissions.followUp +
        outreachData.paras.admissions.followUp,
      lost:
        outreachData.akin.admissions.lost +
        outreachData.first.admissions.lost +
        outreachData.paras.admissions.lost,
      notConnected:
        outreachData.akin.admissions.notConnected +
        outreachData.first.admissions.notConnected +
        outreachData.paras.admissions.notConnected,
    },
    followUp: {
      outreached:
        outreachData.akin.followUp.outreached +
        outreachData.first.followUp.outreached +
        outreachData.paras.followUp.outreached,
      educated:
        outreachData.akin.followUp.educated +
        outreachData.first.followUp.educated +
        outreachData.paras.followUp.educated,
      completed:
        outreachData.akin.followUp.completed +
        outreachData.first.followUp.completed +
        outreachData.paras.followUp.completed,
      bookings:
        outreachData.akin.followUp.bookings +
        outreachData.first.followUp.bookings +
        outreachData.paras.followUp.bookings,
      careImpact: Math.round(
        (outreachData.akin.followUp.careImpact +
          outreachData.first.followUp.careImpact +
          outreachData.paras.followUp.careImpact) /
          3,
      ),
      costHelp:
        outreachData.akin.followUp.costHelp +
        outreachData.first.followUp.costHelp +
        outreachData.paras.followUp.costHelp,
      insurance:
        outreachData.akin.followUp.insurance +
        outreachData.first.followUp.insurance +
        outreachData.paras.followUp.insurance,
      doctorDep:
        outreachData.akin.followUp.doctorDep +
        outreachData.first.followUp.doctorDep +
        outreachData.paras.followUp.doctorDep,
      secondOpinion:
        outreachData.akin.followUp.secondOpinion +
        outreachData.first.followUp.secondOpinion +
        outreachData.paras.followUp.secondOpinion,
      followUp:
        outreachData.akin.followUp.followUp +
        outreachData.first.followUp.followUp +
        outreachData.paras.followUp.followUp,
      lost:
        outreachData.akin.followUp.lost +
        outreachData.first.followUp.lost +
        outreachData.paras.followUp.lost,
      notConnected:
        outreachData.akin.followUp.notConnected +
        outreachData.first.followUp.notConnected +
        outreachData.paras.followUp.notConnected,
    },
    radiology: {
      outreached:
        outreachData.akin.radiology.outreached +
        outreachData.first.radiology.outreached +
        outreachData.paras.radiology.outreached,
      educated:
        outreachData.akin.radiology.educated +
        outreachData.first.radiology.educated +
        outreachData.paras.radiology.educated,
      completed:
        outreachData.akin.radiology.completed +
        outreachData.first.radiology.completed +
        outreachData.paras.radiology.completed,
      bookings:
        outreachData.akin.radiology.bookings +
        outreachData.first.radiology.bookings +
        outreachData.paras.radiology.bookings,
      careImpact: Math.round(
        (outreachData.akin.radiology.careImpact +
          outreachData.first.radiology.careImpact +
          outreachData.paras.radiology.careImpact) /
          3,
      ),
      costHelp:
        outreachData.akin.radiology.costHelp +
        outreachData.first.radiology.costHelp +
        outreachData.paras.radiology.costHelp,
      insurance:
        outreachData.akin.radiology.insurance +
        outreachData.first.radiology.insurance +
        outreachData.paras.radiology.insurance,
      doctorDep:
        outreachData.akin.radiology.doctorDep +
        outreachData.first.radiology.doctorDep +
        outreachData.paras.radiology.doctorDep,
      secondOpinion:
        outreachData.akin.radiology.secondOpinion +
        outreachData.first.radiology.secondOpinion +
        outreachData.paras.radiology.secondOpinion,
      followUp:
        outreachData.akin.radiology.followUp +
        outreachData.first.radiology.followUp +
        outreachData.paras.radiology.followUp,
      lost:
        outreachData.akin.radiology.lost +
        outreachData.first.radiology.lost +
        outreachData.paras.radiology.lost,
      notConnected:
        outreachData.akin.radiology.notConnected +
        outreachData.first.radiology.notConnected +
        outreachData.paras.radiology.notConnected,
    },
    referral: {
      outreached:
        outreachData.akin.referral.outreached +
        outreachData.first.referral.outreached +
        outreachData.paras.referral.outreached,
      educated:
        outreachData.akin.referral.educated +
        outreachData.first.referral.educated +
        outreachData.paras.referral.educated,
      completed:
        outreachData.akin.referral.completed +
        outreachData.first.referral.completed +
        outreachData.paras.referral.completed,
      bookings:
        outreachData.akin.referral.bookings +
        outreachData.first.referral.bookings +
        outreachData.paras.referral.bookings,
      careImpact: Math.round(
        (outreachData.akin.referral.careImpact +
          outreachData.first.referral.careImpact +
          outreachData.paras.referral.careImpact) /
          3,
      ),
      costHelp:
        outreachData.akin.referral.costHelp +
        outreachData.first.referral.costHelp +
        outreachData.paras.referral.costHelp,
      insurance:
        outreachData.akin.referral.insurance +
        outreachData.first.referral.insurance +
        outreachData.paras.referral.insurance,
      doctorDep:
        outreachData.akin.referral.doctorDep +
        outreachData.first.referral.doctorDep +
        outreachData.paras.referral.doctorDep,
      secondOpinion:
        outreachData.akin.referral.secondOpinion +
        outreachData.first.referral.secondOpinion +
        outreachData.paras.referral.secondOpinion,
      followUp:
        outreachData.akin.referral.followUp +
        outreachData.first.referral.followUp +
        outreachData.paras.referral.followUp,
      lost:
        outreachData.akin.referral.lost +
        outreachData.first.referral.lost +
        outreachData.paras.referral.lost,
      notConnected:
        outreachData.akin.referral.notConnected +
        outreachData.first.referral.notConnected +
        outreachData.paras.referral.notConnected,
    },
  };

  const renderCounsellorView = () => (
    <>
      {/* Users Section Header */}
      <tr className="bg-gradient-to-r from-[#103A6D] via-[#2370b8] to-[#103A6D]">
        <th className="px-4 py-3 text-left text-sm font-bold border-r border-white/20 text-white">
          Users
        </th>
        <th
          colSpan={4}
          className="px-4 py-3 text-center text-sm font-bold border-r border-white/30 bg-white/10 text-white"
        >
          Akin
        </th>
        <th
          colSpan={4}
          className="px-4 py-3 text-center text-sm font-bold border-r border-white/30 bg-white/10 text-white"
        >
          First
        </th>
        <th
          colSpan={4}
          className="px-4 py-3 text-center text-sm font-bold bg-white/10 text-white"
        >
          Paras
        </th>
      </tr>

      {/* Unique Patients Outreache */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-blue-50 to-transparent">
          Unique Patients Outreached
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D] border-r border-gray-200"
        >
          {outreachData.akin.uniqueOutreached}
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D] border-r border-gray-200"
        >
          {outreachData.first.uniqueOutreached}
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]"
        >
          {outreachData.paras.uniqueOutreached}
        </td>
      </motion.tr>

      {/* Unique Patients Educated */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="border-b-2 border-gray-300 hover:bg-purple-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-purple-50 to-transparent">
          Unique Patients Educated (Connected)
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-purple-700 border-r border-gray-200"
        >
          {outreachData.akin.uniqueEducated}
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-purple-700 border-r border-gray-200"
        >
          {outreachData.first.uniqueEducated}
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-purple-700"
        >
          {outreachData.paras.uniqueEducated}
        </td>
      </motion.tr>

      {/* Actionables Section Header */}
      <tr className="bg-gradient-to-r from-[#103A6D] via-[#2370b8] to-[#103A6D]">
        <th className="px-4 py-4 text-left text-sm font-bold border-r border-white/20 text-white">
          Actionables
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Admissions
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Follow Up
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Radiology
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/30 text-white">
          Referral
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Admissions
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Follow Up
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Radiology
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/30 text-white">
          Referral
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Admissions
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Follow Up
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Radiology
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold text-white">
          Referral
        </th>
      </tr>

      {/* Patients Outreached */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
        className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-blue-50 to-transparent">
          Unique Patients Outreached by Actionables
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.akin.admissions.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.akin.followUp.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.akin.radiology.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D] border-r border-gray-200">
          {outreachData.akin.referral.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.first.admissions.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.first.followUp.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.first.radiology.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D] border-r border-gray-200">
          {outreachData.first.referral.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.paras.admissions.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.paras.followUp.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.paras.radiology.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {outreachData.paras.referral.outreached}
        </td>
      </motion.tr>

      {/* Educated */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.7 }}
        className="border-b border-gray-200 hover:bg-purple-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-purple-50 to-transparent">
          Unique Patients Educated by Actionables
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.akin.admissions.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.akin.followUp.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.akin.radiology.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700 border-r border-gray-200">
          {outreachData.akin.referral.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.first.admissions.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.first.followUp.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.first.radiology.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700 border-r border-gray-200">
          {outreachData.first.referral.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.paras.admissions.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.paras.followUp.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.paras.radiology.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {outreachData.paras.referral.educated}
        </td>
      </motion.tr>

      {/* Completed Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
        className="border-b border-gray-200 bg-gradient-to-r from-emerald-50/80 to-transparent hover:from-emerald-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-emerald-900 bg-gradient-to-r from-emerald-100 to-emerald-50">
          Completed
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.akin.admissions.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.akin.followUp.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.akin.radiology.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700 border-r border-gray-200">
          {outreachData.akin.referral.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.first.admissions.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.first.followUp.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.first.radiology.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700 border-r border-gray-200">
          {outreachData.first.referral.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.paras.admissions.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.paras.followUp.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.paras.radiology.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {outreachData.paras.referral.completed}
        </td>
      </motion.tr>

      {/* Bookings Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.9 }}
        className="border-b border-gray-200 bg-gradient-to-r from-teal-50/80 to-transparent hover:from-teal-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-teal-900 bg-gradient-to-r from-teal-100 to-teal-50">
          Bookings
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.akin.admissions.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.akin.followUp.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.akin.radiology.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700 border-r border-gray-200">
          {outreachData.akin.referral.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.first.admissions.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.first.followUp.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.first.radiology.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700 border-r border-gray-200">
          {outreachData.first.referral.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.paras.admissions.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.paras.followUp.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.paras.radiology.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {outreachData.paras.referral.bookings}
        </td>
      </motion.tr>

      {/* Care Impact Rate Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.0 }}
        className="border-b-2 border-emerald-700/40 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 transition-colors shadow-lg"
      >
        <td className="px-4 py-4 text-sm font-bold text-white shadow-md">
          Care Impact Rate
          <br />
          <span className="text-xs font-normal">
            ((Completed+Bookings)/Patients Educated)
          </span>
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.akin.admissions.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.akin.followUp.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.akin.radiology.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white border-r border-emerald-700/30">
          {outreachData.akin.referral.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.first.admissions.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.first.followUp.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.first.radiology.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white border-r border-emerald-700/30">
          {outreachData.first.referral.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.paras.admissions.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.paras.followUp.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.paras.radiology.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {outreachData.paras.referral.careImpact}%
        </td>
      </motion.tr>

      {/* Cost Help Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.1 }}
        className="border-b border-gray-200 hover:bg-amber-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-amber-50 to-transparent">
          Cost Help
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.akin.admissions.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.akin.followUp.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.akin.radiology.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700 border-r border-gray-200">
          {outreachData.akin.referral.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.first.admissions.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.first.followUp.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.first.radiology.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700 border-r border-gray-200">
          {outreachData.first.referral.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.paras.admissions.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.paras.followUp.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.paras.radiology.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {outreachData.paras.referral.costHelp}
        </td>
      </motion.tr>

      {/* Insurance / Loan Pending Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.2 }}
        className="border-b border-gray-200 hover:bg-indigo-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-indigo-50 to-transparent">
          Insurance / Loan Pending
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.akin.admissions.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.akin.followUp.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.akin.radiology.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700 border-r border-gray-200">
          {outreachData.akin.referral.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.first.admissions.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.first.followUp.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.first.radiology.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700 border-r border-gray-200">
          {outreachData.first.referral.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.paras.admissions.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.paras.followUp.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.paras.radiology.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {outreachData.paras.referral.insurance}
        </td>
      </motion.tr>

      {/* Doctor / Reports Dependency Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.3 }}
        className="border-b border-gray-200 hover:bg-pink-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-pink-50 to-transparent">
          Doctor / Reports Dependency
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.akin.admissions.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.akin.followUp.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.akin.radiology.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700 border-r border-gray-200">
          {outreachData.akin.referral.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.first.admissions.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.first.followUp.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.first.radiology.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700 border-r border-gray-200">
          {outreachData.first.referral.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.paras.admissions.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.paras.followUp.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.paras.radiology.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {outreachData.paras.referral.doctorDep}
        </td>
      </motion.tr>

      {/* Wants Second Opinion Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.4 }}
        className="border-b border-gray-200 hover:bg-cyan-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-cyan-50 to-transparent">
          Wants Second Opinion
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.akin.admissions.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.akin.followUp.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.akin.radiology.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700 border-r border-gray-200">
          {outreachData.akin.referral.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.first.admissions.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.first.followUp.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.first.radiology.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700 border-r border-gray-200">
          {outreachData.first.referral.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.paras.admissions.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.paras.followUp.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.paras.radiology.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {outreachData.paras.referral.secondOpinion}
        </td>
      </motion.tr>

      {/* Follow Up Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.5 }}
        className="border-b border-gray-200 hover:bg-lime-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-lime-50 to-transparent">
          Follow Up
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.akin.admissions.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.akin.followUp.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.akin.radiology.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700 border-r border-gray-200">
          {outreachData.akin.referral.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.first.admissions.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.first.followUp.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.first.radiology.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700 border-r border-gray-200">
          {outreachData.first.referral.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.paras.admissions.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.paras.followUp.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.paras.radiology.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {outreachData.paras.referral.followUp}
        </td>
      </motion.tr>

      {/* Lost Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.6 }}
        className="border-b border-gray-200 hover:bg-red-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-red-50 to-transparent">
          Lost
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.akin.admissions.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.akin.followUp.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.akin.radiology.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700 border-r border-gray-200">
          {outreachData.akin.referral.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.first.admissions.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.first.followUp.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.first.radiology.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700 border-r border-gray-200">
          {outreachData.first.referral.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.paras.admissions.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.paras.followUp.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.paras.radiology.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {outreachData.paras.referral.lost}
        </td>
      </motion.tr>

      {/* Not Connected Row */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.7 }}
        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-gray-100 to-transparent">
          Not Connected
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.akin.admissions.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.akin.followUp.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.akin.radiology.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700 border-r border-gray-200">
          {outreachData.akin.referral.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.first.admissions.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.first.followUp.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.first.radiology.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700 border-r border-gray-200">
          {outreachData.first.referral.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.paras.admissions.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.paras.followUp.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.paras.radiology.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {outreachData.paras.referral.notConnected}
        </td>
      </motion.tr>
    </>
  );

  const renderTotalView = () => (
    <>
      {/* Users Section Header - Total */}
      <tr className="bg-gradient-to-r from-[#103A6D] via-[#2370b8] to-[#103A6D]">
        <th className="px-4 py-3 text-left text-sm font-bold border-r border-white/20 text-white">
          Users
        </th>
        <th
          colSpan={4}
          className="px-4 py-3 text-center text-sm font-bold text-white"
        >
          Total
        </th>
      </tr>

      {/* Unique Patients Outreached - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
        className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-blue-50 to-transparent">
          Unique Patients Outreached
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]"
        >
          {totals.uniqueOutreached}
        </td>
      </motion.tr>

      {/* Unique Patients Educated - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
        className="border-b-2 border-gray-300 hover:bg-purple-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-purple-50 to-transparent">
          Unique Patients Educated (Connected)
        </td>
        <td
          colSpan={4}
          className="px-3 py-4 text-sm text-center font-semibold text-purple-700"
        >
          {totals.uniqueEducated}
        </td>
      </motion.tr>

      {/* Actionables Section Header - Total */}
      <tr className="bg-gradient-to-r from-[#103A6D] via-[#2370b8] to-[#103A6D]">
        <th className="px-4 py-4 text-left text-sm font-bold border-r border-white/20 text-white">
          Actionables
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Admissions
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Follow Up
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold border-r border-white/10 text-white">
          Radiology
        </th>
        <th className="px-3 py-3 text-center text-xs font-semibold text-white">
          Referral
        </th>
      </tr>

      {/* Patients Outreached - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
        className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-blue-50 to-transparent">
          Unique Patients Outreached by Actionables
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {totals.admissions.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {totals.followUp.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {totals.radiology.outreached}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-[#103A6D]">
          {totals.referral.outreached}
        </td>
      </motion.tr>

      {/* Educated - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.7 }}
        className="border-b border-gray-200 hover:bg-purple-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-purple-50 to-transparent">
          Unique Patients Educated by Actionables
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {totals.admissions.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {totals.followUp.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {totals.radiology.educated}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-purple-700">
          {totals.referral.educated}
        </td>
      </motion.tr>

      {/* Completed Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.8 }}
        className="border-b border-gray-200 bg-gradient-to-r from-emerald-50/80 to-transparent hover:from-emerald-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-emerald-900 bg-gradient-to-r from-emerald-100 to-emerald-50">
          Completed
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {totals.admissions.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {totals.followUp.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {totals.radiology.completed}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-emerald-700">
          {totals.referral.completed}
        </td>
      </motion.tr>

      {/* Bookings Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.9 }}
        className="border-b border-gray-200 bg-gradient-to-r from-teal-50/80 to-transparent hover:from-teal-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-teal-900 bg-gradient-to-r from-teal-100 to-teal-50">
          Bookings
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {totals.admissions.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {totals.followUp.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {totals.radiology.bookings}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-teal-700">
          {totals.referral.bookings}
        </td>
      </motion.tr>

      {/* Care Impact Rate Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.0 }}
        className="border-b-2 border-emerald-700/40 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 transition-colors shadow-lg"
      >
        <td className="px-4 py-4 text-sm font-bold text-white shadow-md">
          Care Impact Rate
          <br />
          <span className="text-xs font-normal">
            ((Completed+Bookings)/Patients Educated)
          </span>
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {totals.admissions.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {totals.followUp.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {totals.radiology.careImpact}%
        </td>
        <td className="px-3 py-4 text-center text-sm font-bold text-white">
          {totals.referral.careImpact}%
        </td>
      </motion.tr>

      {/* Cost Help Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.1 }}
        className="border-b border-gray-200 hover:bg-amber-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-amber-50 to-transparent">
          Cost Help
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {totals.admissions.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {totals.followUp.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {totals.radiology.costHelp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-amber-700">
          {totals.referral.costHelp}
        </td>
      </motion.tr>

      {/* Insurance / Loan Pending Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.2 }}
        className="border-b border-gray-200 hover:bg-indigo-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-indigo-50 to-transparent">
          Insurance / Loan Pending
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {totals.admissions.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {totals.followUp.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {totals.radiology.insurance}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-indigo-700">
          {totals.referral.insurance}
        </td>
      </motion.tr>

      {/* Doctor / Reports Dependency Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.3 }}
        className="border-b border-gray-200 hover:bg-pink-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-pink-50 to-transparent">
          Doctor / Reports Dependency
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {totals.admissions.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {totals.followUp.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {totals.radiology.doctorDep}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-pink-700">
          {totals.referral.doctorDep}
        </td>
      </motion.tr>

      {/* Wants Second Opinion Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.4 }}
        className="border-b border-gray-200 hover:bg-cyan-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-cyan-50 to-transparent">
          Wants Second Opinion
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {totals.admissions.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {totals.followUp.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {totals.radiology.secondOpinion}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-cyan-700">
          {totals.referral.secondOpinion}
        </td>
      </motion.tr>

      {/* Follow Up Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.5 }}
        className="border-b border-gray-200 hover:bg-lime-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-lime-50 to-transparent">
          Follow Up
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {totals.admissions.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {totals.followUp.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {totals.radiology.followUp}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-lime-700">
          {totals.referral.followUp}
        </td>
      </motion.tr>

      {/* Lost Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.6 }}
        className="border-b border-gray-200 hover:bg-red-50/50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-red-50 to-transparent">
          Lost
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {totals.admissions.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {totals.followUp.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {totals.radiology.lost}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-red-700">
          {totals.referral.lost}
        </td>
      </motion.tr>

      {/* Not Connected Row - Total */}
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 1.7 }}
        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <td className="px-4 py-4 text-sm font-bold text-[#103A6D] bg-gradient-to-r from-gray-100 to-transparent">
          Not Connected
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {totals.admissions.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {totals.followUp.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {totals.radiology.notConnected}
        </td>
        <td className="px-3 py-4 text-sm text-center font-semibold text-gray-700">
          {totals.referral.notConnected}
        </td>
      </motion.tr>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-xl overflow-hidden"
    >
      {/* Toggle View */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-[#103A6D]/5 to-transparent">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ToggleLeft className="size-5 text-[#103A6D]" />
            <span className="text-sm font-semibold text-[#103A6D]">
              View Mode:
            </span>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-md border border-gray-200">
            <button
              onClick={() => setViewMode("total")}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                viewMode === "total"
                  ? "bg-gradient-to-r from-[#103A6D] to-[#2370b8] text-white shadow-md"
                  : "text-[#103A6D] hover:bg-gray-100"
              }`}
            >
              Total
            </button>
            <button
              onClick={() => setViewMode("counsellor")}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-all duration-200 ${
                viewMode === "counsellor"
                  ? "bg-gradient-to-r from-[#103A6D] to-[#2370b8] text-white shadow-md"
                  : "text-[#103A6D] hover:bg-gray-100"
              }`}
            >
              Counsellor Breakup
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full">
          <tbody>
            {viewMode === "counsellor"
              ? renderCounsellorView()
              : renderTotalView()}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}