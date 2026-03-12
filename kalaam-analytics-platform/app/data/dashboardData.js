export const clients = [
  { id: "all", name: "All Clients" },
  { id: "apollo", name: "Apollo" },
  { id: "sunrise", name: "Sunrise" },
  { id: "citycare", name: "CityCare" },
];

export const centersByClient = {
  all: [
    { id: "all", name: "All Centers" },
    { id: "bangalore", name: "Bangalore" },
    { id: "hyderabad", name: "Hyderabad" },
    { id: "chennai", name: "Chennai" },
    { id: "mumbai", name: "Mumbai" },
    { id: "pune", name: "Pune" },
  ],
  apollo: [
    { id: "all", name: "All Centers" },
    { id: "apollo-hyd", name: "Apollo Hyderabad" },
    { id: "apollo-che", name: "Apollo Chennai" },
    { id: "apollo-blr", name: "Apollo Bangalore" },
  ],
  sunrise: [
    { id: "all", name: "All Centers" },
    { id: "sunrise-del", name: "Sunrise Delhi" },
    { id: "sunrise-gur", name: "Sunrise Gurugram" },
  ],
  citycare: [
    { id: "all", name: "All Centers" },
    { id: "citycare-mum", name: "CityCare Mumbai" },
    { id: "citycare-pun", name: "CityCare Pune" },
    { id: "citycare-nas", name: "CityCare Nashik" },
  ],
};

export const actionables = [
  { key: "IPD Admission Advised", count: 176, icon: "Hotel" },
  { key: "Obstetrics", count: 89, icon: "Baby" },
  { key: "Radiology Advised", count: 136, icon: "Activity" },
  { key: "Labs Advised", count: 204, icon: "TestTube" },
  { key: "Follow-ups Mentioned", count: 122, icon: "UserCheck" },
  { key: "Referrals Mentioned", count: 68, icon: "Users" },
  { key: "Medication Orders", count: 157, icon: "Pill" },
];

export const trendData = [
  { name: "Feb 27", value: 60 },
  { name: "Feb 28", value: 186 },
  { name: "Mar 2", value: 327 },
  { name: "Mar 3", value: 96 },
  { name: "Mar 4", value: 45 },
  { name: "Mar 5", value: 176 },
  { name: "Mar 6", value: 246 },
];

export const conversionRows = [
  { category: "IPD Admission", total: 33, converted: 1, booking: 0, followUp: 0, lost: 0, pending: 32, convRate: "100%", lostRate: "0%" },
  { category: "Radiology", total: 101, converted: 2, booking: 0, followUp: 0, lost: 0, pending: 98, convRate: "100%", lostRate: "0%" },
  { category: "Labs", total: 119, converted: 2, booking: 0, followUp: 1, lost: 0, pending: 116, convRate: "67%", lostRate: "0%" },
  { category: "Follow-ups", total: 125, converted: 6, booking: 0, followUp: 2, lost: 0, pending: 116, convRate: "75%", lostRate: "0%" },
  { category: "Referrals", total: 24, converted: 1, booking: 0, followUp: 0, lost: 0, pending: 23, convRate: "100%", lostRate: "0%" },
  { category: "Medication", total: 209, converted: 7, booking: 0, followUp: 3, lost: 0, pending: 198, convRate: "70%", lostRate: "0%" },
];

export const ipRows = [
  ["Total Opportunities", 176, "100%"],
  ["Attempted", 154, "87.5%"],
  ["Connected", 134, "76.1%"],
  ["Not Connected", 20, "11.4%"],
  ["Pending", 22, "12.5%"],
  ["Admitted", 58, "33.0%"],
  ["Future Bookings", 41, "23.3%"],
  ["Follow Up", 19, "10.8%"],
  ["Lost", 16, "9.1%"],
];

export const obsRows = [
  ["Total Opportunities", 89, "100%"],
  ["Attempted", 75, "84.3%"],
  ["Connected", 68, "76.4%"],
  ["Not Connected", 7, "7.9%"],
  ["Pending", 14, "15.7%"],
  ["Admitted", 27, "30.3%"],
  ["Future Bookings", 16, "18.0%"],
  ["Follow Up", 11, "12.4%"],
  ["Lost", 9, "10.1%"],
];

export const uploaderAnalyticsRows = [
  { name: "Shama", count: 150 },
  { name: "Kiran", count: 62 },
  { name: "Gaurav", count: 48 },
  { name: "David", count: 26 },
  { name: "Pooja", count: 26 },
  { name: "Padam", count: 5 },
  { name: "Nitika", count: 18 },
  { name: "Rohit", count: 14 },
  { name: "Aman", count: 11 },
  { name: "Neha", count: 9 },
  { name: "Ankit", count: 8 },
  { name: "Farah", count: 6 },
];

export const departmentAnalyticsRows = [
  { department: "Gynaecology", count: 286 },
  { department: "Pediatrics", count: 231 },
  { department: "General OPD", count: 219 },
  { department: "Radiology", count: 184 },
  { department: "Laboratory", count: 136 },
  { department: "Cardiology", count: 121 },
  { department: "Orthopedics", count: 93 },
  { department: "ENT", count: 88 },
  { department: "Dermatology", count: 72 },
  { department: "Neurology", count: 67 },
  { department: "Urology", count: 53 },
  { department: "Oncology", count: 44 },
];

export const hourlyPerformance = [
  { name: "8:00-9:00 AM", appointments: 1, educated: 2, outreached: 3 },
  { name: "9:00-10:00 AM", appointments: 2, educated: 4, outreached: 5 },
  { name: "10:00-11:00 AM", appointments: 2, educated: 3, outreached: 4 },
  { name: "11:00-12:00 PM", appointments: 3, educated: 4, outreached: 5 },
  { name: "12:00-1:00 PM", appointments: 2, educated: 3, outreached: 4 },
  { name: "1:00-2:00 PM", appointments: 1, educated: 2, outreached: 3 },
  { name: "2:00-3:00 PM", appointments: 3, educated: 4, outreached: 5 },
  { name: "3:00-4:00 PM", appointments: 4, educated: 5, outreached: 6 },
  { name: "4:00-5:00 PM", appointments: 3, educated: 4, outreached: 5 },
  { name: "5:00-6:00 PM", appointments: 2, educated: 3, outreached: 4 },
  { name: "6:00-7:00 PM", appointments: 2, educated: 2, outreached: 3 },
  { name: "7:00-8:00 PM", appointments: 1, educated: 2, outreached: 2 },
  { name: "8:00-9:00 PM", appointments: 1, educated: 1, outreached: 2 },
];
