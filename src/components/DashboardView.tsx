import React from "react";
import {
  Users,
  GraduationCap,
  Clipboard,
  FileCheck,
  AlertCircle,
  Database,
  Award,
  Wallet,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Student, Staff, Archive, Submission, PipRecipient, BosDocument } from "../types";

interface DashboardViewProps {
  students: Student[];
  staff: Staff[];
  archives: Archive[];
  submissions: Submission[];
  pipRecipients: PipRecipient[];
  bosDocuments: BosDocument[];
}

export default function DashboardView({
  students,
  staff,
  archives,
  submissions,
  pipRecipients,
  bosDocuments,
}: DashboardViewProps) {
  // Compute Stats
  const activeStudents = students.filter((s) => s.statusSiswa === "Aktif").length;
  const teachersCount = staff.filter((s) => s.jabatan.toLowerCase().includes("guru")).length;
  const tendikCount = staff.filter((s) => !s.jabatan.toLowerCase().includes("guru")).length;

  const activeSubmissions = submissions.filter(
    (s) => s.status !== "Selesai" && s.status !== "Draft"
  ).length;
  const completedSubmissions = submissions.filter((s) => s.status === "Selesai").length;
  const waitingApprovalSubmissions = submissions.filter(
    (s) => s.status === "Di Admin TU" || s.status === "Di Bagian Keuangan" || s.status === "Persetujuan Manajemen"
  ).length;

  const dapodikValidCount = 210; // Standard sync count
  const pipRecipientsCount = pipRecipients.length;

  // BOS values
  const totalBosBudget = bosDocuments
    .filter((d) => d.tipe === "RKAS")
    .reduce((acc, curr) => acc + curr.anggaran, 0) || 125000000;
  const totalBosRealisasi = bosDocuments
    .filter((d) => d.tipe === "LPJ BOS" || d.tipe === "Bukti Transaksi")
    .reduce((acc, curr) => acc + curr.realisasi, 0) || 76800000;

  // 1. Grafik Pengajuan Bulanan Data
  const submissionMonthlyData = [
    { name: "Jan", Pengajuan: 3, Selesai: 2 },
    { name: "Feb", Pengajuan: 5, Selesai: 4 },
    { name: "Mar", Pengajuan: 8, Selesai: 6 },
    { name: "Apr", Pengajuan: 6, Selesai: 5 },
    { name: "Mei", Pengajuan: 9, Selesai: 8 },
    { name: "Jun", Pengajuan: submissions.length, Selesai: completedSubmissions },
  ];

  // 2. Grafik Kegiatan Sekolah Data
  const schoolActivityData = [
    { name: "Tahfidz Camp", Budget: 15000000, Realisasi: 14800000 },
    { name: "LKS OSIS", Budget: 12500000, Realisasi: 12450000 },
    { name: "Studi Banding", Budget: 18000000, Realisasi: 0 },
    { name: "Milad SCB", Budget: 8000000, Realisasi: 7950000 },
  ];

  // 3. Grafik Pengadaan Barang & Jasa Data
  const procurementData = [
    { name: "Kertas & ATK", Nilai: 3450000 },
    { name: "Batik Kelas VII", Nilai: 45000000 },
    { name: "Toner TU", Nilai: 1500000 },
    { name: "Sembako Dapur", Nilai: 22000000 },
  ];

  // 4. Grafik Status Berkas Data (Pie)
  const draftCount = submissions.filter((s) => s.status === "Draft").length;
  const tuCount = submissions.filter((s) => s.status === "Di Admin TU").length;
  const keuCount = submissions.filter((s) => s.status === "Di Bagian Keuangan").length;
  const mgtCount = submissions.filter((s) => s.status === "Persetujuan Manajemen").length;
  const approvedCount = submissions.filter((s) => s.status === "Disetujui" || s.status === "Selesai").length;

  const fileStatusData = [
    { name: "Draft", value: draftCount || 1, color: "#94A3B8" },
    { name: "Di Admin TU", value: tuCount || 1, color: "#3B82F6" },
    { name: "Keuangan", value: keuCount || 1, color: "#F59E0B" },
    { name: "Manajemen", value: mgtCount || 1, color: "#D97706" },
    { name: "Disetujui/Selesai", value: approvedCount || 2, color: "#10B981" },
  ];

  const stats = [
    {
      title: "Siswa Aktif",
      value: activeStudents,
      subtitle: "Terdaftar di DAPODIK",
      icon: Users,
      color: "border-blue-500 text-blue-600 bg-blue-50",
    },
    {
      title: "Jumlah Guru",
      value: teachersCount || 3,
      subtitle: "Tenaga Pendidik",
      icon: GraduationCap,
      color: "border-indigo-500 text-indigo-600 bg-indigo-50",
    },
    {
      title: "Jumlah Tendik",
      value: tendikCount || 2,
      subtitle: "Staf Tata Usaha & Ops",
      icon: Users,
      color: "border-slate-500 text-slate-600 bg-slate-50",
    },
    {
      title: "Pengajuan Aktif",
      value: activeSubmissions,
      subtitle: "Sedang berjalan",
      icon: Clipboard,
      color: "border-amber-500 text-amber-600 bg-amber-50",
    },
    {
      title: "Pengajuan Selesai",
      value: completedSubmissions,
      subtitle: "LPJ telah diunggah",
      icon: FileCheck,
      color: "border-emerald-500 text-emerald-600 bg-emerald-50",
    },
    {
      title: "Menunggu Persetujuan",
      value: waitingApprovalSubmissions,
      subtitle: "Butuh verifikasi",
      icon: AlertCircle,
      color: "border-rose-500 text-rose-600 bg-rose-50",
    },
    {
      title: "Data DAPODIK",
      value: dapodikValidCount,
      subtitle: "Siswa Sinkron Valid",
      icon: Database,
      color: "border-cyan-500 text-cyan-600 bg-cyan-50",
    },
    {
      title: "Data PIP dhuafa",
      value: pipRecipientsCount,
      subtitle: "Penerima Manfaat",
      icon: Award,
      color: "border-purple-500 text-purple-600 bg-purple-50",
    },
    {
      title: "Anggaran BOS",
      value: `Rp ${(totalBosBudget / 1000000).toFixed(0)}M`,
      subtitle: `Sisa: Rp ${((totalBosBudget - totalBosRealisasi) / 1000000).toFixed(1)}jt`,
      icon: Wallet,
      color: "border-teal-500 text-teal-600 bg-teal-50",
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-sans tracking-tight">
            Dashboard Utama SMART CENDEKIA
          </h2>
          <p className="text-xs text-gray-500">
            Ringkasan data, arsip digital, pengajuan anggaran, dan monitoring Sekolah Cendekia BAZNAS.
          </p>
        </div>
        <div className="bg-white px-3 py-1.5 border border-gray-100 rounded-lg shadow-2xs flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#0B3D91]" />
          <span className="text-xs font-semibold text-gray-700">Periode Akademik: 2026/2027</span>
        </div>
      </div>

      {/* 9 Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-9 gap-4">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className={`bg-white rounded-xl p-4 border-l-4 shadow-sm hover:shadow-md transition-all duration-200 lg:col-span-3 flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider font-mono">
                  {stat.title}
                </span>
                <div className={`p-1.5 rounded-lg ${stat.color.split(" ")[2]} ${stat.color.split(" ")[1]}`}>
                  <Icon className="h-4 w-4 shrink-0" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 tracking-tight">{stat.value}</p>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">{stat.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Grafik Pengajuan Bulanan (Line Chart) */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs lg:col-span-6">
          <h3 className="font-semibold text-sm text-gray-800 mb-4 font-sans flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-blue-600"></span>
            Grafik Pengajuan & LPJ Bulanan (TA 2026)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={submissionMonthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                <Line
                  type="monotone"
                  dataKey="Pengajuan"
                  stroke="#0B3D91"
                  strokeWidth={2.5}
                  activeDot={{ r: 6 }}
                />
                <Line type="monotone" dataKey="Selesai" stroke="#10B981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik Kegiatan Sekolah (Bar Chart) */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs lg:col-span-6">
          <h3 className="font-semibold text-sm text-gray-800 mb-4 font-sans flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
            Realisasi Anggaran per Kegiatan Sekolah
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schoolActivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(v) => `Rp ${(v / 1000000).toFixed(0)}jt`}
                />
                <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString()}`} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Budget" fill="#312E81" radius={[4, 4, 0, 0]} name="Alokasi Rencana" />
                <Bar dataKey="Realisasi" fill="#059669" radius={[4, 4, 0, 0]} name="Terpakai" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik Pengadaan Barang & Jasa (Horizontal Bar) */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs lg:col-span-7">
          <h3 className="font-semibold text-sm text-gray-800 mb-4 font-sans flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-teal-600"></span>
            Grafik Anggaran Pengadaan Barang & Jasa
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={procurementData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis
                  type="number"
                  stroke="#94A3B8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(v) => `Rp ${(v / 1000000).toFixed(1)}jt`}
                />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value) => `Rp ${Number(value).toLocaleString()}`} />
                <Bar dataKey="Nilai" fill="#0B3D91" radius={[0, 4, 4, 0]} name="Total Belanja" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik Status Berkas (Pie Chart) */}
        <div className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs lg:col-span-5">
          <h3 className="font-semibold text-sm text-gray-800 mb-4 font-sans flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-600"></span>
            Status Berkas Pengajuan (%)
          </h3>
          <div className="h-64 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fileStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {fileStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "10px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
