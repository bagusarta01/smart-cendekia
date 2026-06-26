import React, { useState } from "react";
import {
  Plus,
  Send,
  Clock,
  CheckCircle,
  FileText,
  AlertTriangle,
  User,
  Activity,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Search,
  Download,
  Eye,
  Lock,
} from "lucide-react";
import { Submission, SubmissionStatus, SubmissionType, Role } from "../types";

interface AdministrasiPengajuanViewProps {
  submissions: Submission[];
  userRole: Role;
  currentUser: string;
  onUpdateSubmissions: (list: Submission[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function AdministrasiPengajuanView({
  submissions,
  userRole,
  currentUser,
  onUpdateSubmissions,
  onAddAuditLog,
}: AdministrasiPengajuanViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("Semua");

  // Form states
  const [formPicName, setFormPicName] = useState("Abdul Rozak, S.Hum.");
  const [formPicUnit, setFormPicUnit] = useState("Tata Usaha");
  const [formPicWhatsapp, setFormPicWhatsapp] = useState("085677778888");
  const [formKeperluan, setFormKeperluan] = useState<SubmissionType>(SubmissionType.KEGIATAN_ACARA);
  const [formNamaKegiatan, setFormNamaKegiatan] = useState("");
  const [formDeskripsi, setFormDeskripsi] = useState("");
  const [formTanggalMulai, setFormTanggalMulai] = useState(new Date().toISOString().split("T")[0]);
  const [formTanggalSelesai, setFormTanggalSelesai] = useState(new Date().toISOString().split("T")[0]);
  const [formPengajuanDana, setFormPengajuanDana] = useState(0);
  const [formDanaYangDigunakan, setFormDanaYangDigunakan] = useState(0);

  // State for previewing and access control
  const [activePreview, setActivePreview] = useState<{
    submission: Submission;
    fileType: "proposal" | "rab" | "lpj";
    fileName: string;
  } | null>(null);

  const [showAccessDeniedModal, setShowAccessDeniedModal] = useState<{
    picName: string;
    requiredRole: string;
  } | null>(null);

  const hasAccessToAttachment = (sub: Submission): boolean => {
    // Super Admin, Admin TU can access all
    if (userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN_TU) {
      return true;
    }
    // PIC of the submission can access their own
    if (sub.picName.toLowerCase().trim() === currentUser.toLowerCase().trim()) {
      return true;
    }
    return false;
  };

  const handleViewAttachment = (sub: Submission, fileType: "proposal" | "rab" | "lpj", fileName: string) => {
    if (hasAccessToAttachment(sub)) {
      setActivePreview({
        submission: sub,
        fileType,
        fileName,
      });
      onAddAuditLog(
        "Tinjau Dokumen",
        "Administrasi Pengajuan",
        `Meninjau dokumen ${fileType.toUpperCase()} untuk pengajuan ${sub.namaKegiatan} (ID: ${sub.id}).`
      );
    } else {
      setShowAccessDeniedModal({
        picName: sub.picName,
        requiredRole: "Super Admin, Admin TU, atau PIC penanggung jawab: " + sub.picName
      });
      onAddAuditLog(
        "Akses Ditolak",
        "Administrasi Pengajuan",
        `Percobaan peninjauan lampiran ${fileType.toUpperCase()} ditolak karena peran ${userRole} tidak memiliki hak akses (PIC: ${sub.picName}).`
      );
    }
  };

  const handleDownloadFile = (sub: Submission, fileType: "proposal" | "rab" | "lpj", fileName: string) => {
    let content = "";
    const lineBreak = "\r\n";
    
    content += "==========================================================" + lineBreak;
    content += "               SEKOLAH CENDEKIA BAZNAS BOGOR             " + lineBreak;
    content += "      Sistem Administrasi Terpadu SMART CENDEKIA         " + lineBreak;
    content += "==========================================================" + lineBreak;
    content += `ID Dokumen : SCB-${fileType.toUpperCase()}-${sub.id}` + lineBreak;
    content += `Tanggal    : ${sub.tanggalMulai}` + lineBreak;
    content += "----------------------------------------------------------" + lineBreak;
    
    if (fileType === "proposal") {
      content += "DOKUMEN PROPOSAL PENGAJUAN KEGIATAN & OPERASIONAL" + lineBreak + lineBreak;
      content += `Nama Kegiatan   : ${sub.namaKegiatan}` + lineBreak;
      content += `Keperluan       : ${sub.keperluan}` + lineBreak;
      content += `PIC Pengaju     : ${sub.picName} (${sub.picUnit})` + lineBreak;
      content += `Dana Diajukan   : Rp ${sub.pengajuanDana.toLocaleString()}` + lineBreak;
      content += `Durasi Program  : ${sub.tanggalMulai} s/d ${sub.tanggalSelesai}` + lineBreak;
      content += `Status Alur     : ${sub.status}` + lineBreak + lineBreak;
      content += "1. LATAR BELAKANG" + lineBreak;
      content += `   Sekolah Cendekia BAZNAS (SCB) berkomitmen untuk menyelenggarakan program` + lineBreak;
      content += `   pendidikan berkualitas tinggi bagi siswa dhuafa berprestasi. Guna menunjang` + lineBreak;
      content += `   akuntabilitas kegiatan "${sub.namaKegiatan}", proposal ini resmi diserahkan` + lineBreak;
      content += `   dengan justifikasi: "${sub.deskripsi}".` + lineBreak + lineBreak;
      content += "2. TUJUAN" + lineBreak;
      content += "   - Mengoptimalkan efektivitas pencapaian program kerja sekolah." + lineBreak;
      content += "   - Mengawal transparansi penggunaan dana umat." + lineBreak + lineBreak;
      content += "3. PERSETUJUAN SISTEM" + lineBreak;
      content += `   Telah disetujui secara otomatis melalui sistem persetujuan berjenjang SMART CENDEKIA.` + lineBreak;
    } else if (fileType === "rab") {
      const item1 = Math.round(sub.pengajuanDana * 0.4);
      const item2 = Math.round(sub.pengajuanDana * 0.35);
      const item3 = sub.pengajuanDana - item1 - item2;
      
      content += "RENCANA ANGGARAN BIAYA (RAB) DETAIL KEGIATAN" + lineBreak + lineBreak;
      content += `Nama Kegiatan   : ${sub.namaKegiatan}` + lineBreak;
      content += `PIC Pengaju     : ${sub.picName}` + lineBreak;
      content += `Total Estimasi  : Rp ${sub.pengajuanDana.toLocaleString()}` + lineBreak + lineBreak;
      content += "RINCIAN ITEM ANGGARAN:" + lineBreak;
      content += `1. Biaya Operasional & Perlengkapan Teknis : Rp ${item1.toLocaleString()}` + lineBreak;
      content += `2. Konsumsi Peserta & Panitia Kegiatan     : Rp ${item2.toLocaleString()}` + lineBreak;
      content += `3. Transportasi & Logistik Pendukung       : Rp ${item3.toLocaleString()}` + lineBreak;
      content += "----------------------------------------------------------" + lineBreak;
      content += `TOTAL PENGAJUAN                            : Rp ${sub.pengajuanDana.toLocaleString()}` + lineBreak;
    } else {
      const item1 = Math.round(sub.danaYangDigunakan * 0.38);
      const item2 = Math.round(sub.danaYangDigunakan * 0.42);
      const item3 = sub.danaYangDigunakan - item1 - item2;
      const hemat = sub.pengajuanDana - sub.danaYangDigunakan;
      
      content += "LAPORAN PERTANGGUNGJAWABAN (LPJ) KEUANGAN BERKAS" + lineBreak + lineBreak;
      content += `Nama Kegiatan   : ${sub.namaKegiatan}` + lineBreak;
      content += `PIC Pengaju     : ${sub.picName}` + lineBreak;
      content += `Dana Diusulkan  : Rp ${sub.pengajuanDana.toLocaleString()}` + lineBreak;
      content += `Dana Realisasi  : Rp ${sub.danaYangDigunakan.toLocaleString()}` + lineBreak;
      content += `Sisa/Efisiensi  : Rp ${hemat.toLocaleString()}` + lineBreak + lineBreak;
      content += "RINCIAN PENGGUNAAN DANA RIIL:" + lineBreak;
      content += `1. Pembelanjaan Konsumsi Lapangan          : Rp ${item1.toLocaleString()}` + lineBreak;
      content += `2. Sewa Perlengkapan & ATK Kegiatan        : Rp ${item2.toLocaleString()}` + lineBreak;
      content += `3. Biaya Transportasi & Administrasi       : Rp ${item3.toLocaleString()}` + lineBreak;
      content += "----------------------------------------------------------" + lineBreak;
      content += `TOTAL REALISASI LAPANGAN                   : Rp ${sub.danaYangDigunakan.toLocaleString()}` + lineBreak;
    }
    
    content += lineBreak + "Dokumen ini dicetak secara sah dari Sistem Informasi SMART CENDEKIA BAZNAS." + lineBreak;
    
    // Dynamic Blob download trigger
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileType.toUpperCase()}_${sub.id}_${sub.namaKegiatan.replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onAddAuditLog(
      "Unduh Dokumen",
      "Administrasi Pengajuan",
      `Mengunduh berkas fisik ${fileType.toUpperCase()} untuk pengajuan ${sub.namaKegiatan} (ID: ${sub.id}).`
    );
  };

  // Helper to determine role authorization to advance workflow status
  const canAdvanceWorkflow = (status: SubmissionStatus): boolean => {
    if (userRole === Role.SUPER_ADMIN) return true;
    if (status === SubmissionStatus.DRAFT && userRole === Role.ADMIN_TU) return true;
    if (status === SubmissionStatus.DI_ADMIN_TU && userRole === Role.ADMIN_TU) return true;
    if (status === SubmissionStatus.DI_BAGIAN_KEUANGAN && userRole === Role.KEUANGAN) return true;
    if (status === SubmissionStatus.PERSETUJUAN_MANAJEMEN && userRole === Role.MANAJEMEN) return true;
    if (status === SubmissionStatus.DISETUJUI && userRole === Role.ADMIN_TU) return true;
    return false;
  };

  // Status Progression Workflow Order
  const workflowSteps: SubmissionStatus[] = [
    SubmissionStatus.DRAFT,
    SubmissionStatus.DI_ADMIN_TU,
    SubmissionStatus.DI_BAGIAN_KEUANGAN,
    SubmissionStatus.PERSETUJUAN_MANAJEMEN,
    SubmissionStatus.DISETUJUI,
    SubmissionStatus.SELESAI,
  ];

  const handlePromoteStatus = (id: string) => {
    const idx = submissions.findIndex((s) => s.id === id);
    if (idx === -1) return;

    const sub = submissions[idx];
    const currentStepIdx = workflowSteps.indexOf(sub.status);
    if (currentStepIdx === -1 || currentStepIdx === workflowSteps.length - 1) return;

    if (!canAdvanceWorkflow(sub.status)) {
      alert(`[Akses Ditolak] Peran Anda (${userRole}) tidak memiliki wewenang untuk menyetujui tahap "${sub.status}".`);
      return;
    }

    const nextStatus = workflowSteps[currentStepIdx + 1];
    const updated = [...submissions];
    updated[idx] = {
      ...sub,
      status: nextStatus,
    };

    onUpdateSubmissions(updated);
    onAddAuditLog(
      "Persetujuan",
      "Administrasi Pengajuan",
      `Memajukan status pengajuan ${sub.namaKegiatan} (ID: ${sub.id}) dari "${sub.status}" menjadi "${nextStatus}" oleh ${userRole}.`
    );
  };

  const handleDemoteOrReset = (id: string) => {
    const idx = submissions.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const sub = submissions[idx];
    
    if (userRole !== Role.SUPER_ADMIN && userRole !== Role.ADMIN_TU) {
      alert("Hanya Admin TU atau Super Admin yang dapat me-reset status berkas.");
      return;
    }

    const updated = [...submissions];
    updated[idx] = { ...sub, status: SubmissionStatus.DRAFT };
    onUpdateSubmissions(updated);
    onAddAuditLog(
      "Persetujuan",
      "Administrasi Pengajuan",
      `Me-reset status pengajuan ${sub.namaKegiatan} (ID: ${sub.id}) kembali ke "Draft".`
    );
  };

  const handleCreateSubmission = (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Automatic Deadline Calculation
    let deadlineDate: string | undefined = undefined;
    let statusDeadline: "Green" | "Yellow" | "Red" | undefined = undefined;

    if (
      formKeperluan === SubmissionType.KEGIATAN_ACARA ||
      formKeperluan === SubmissionType.BARANG_JASA ||
      formKeperluan === SubmissionType.LPJ
    ) {
      // Deadline = Start Date + 14 Days
      const start = new Date(formTanggalMulai);
      start.setDate(start.getDate() + 14);
      deadlineDate = start.toISOString().split("T")[0];

      // Urgency Color Calculation based on 2026-06-25 current time
      const today = new Date("2026-06-25");
      const diffTime = start.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 7) {
        statusDeadline = "Green";
      } else if (diffDays >= 3) {
        statusDeadline = "Yellow";
      } else {
        statusDeadline = "Red";
      }
    }

    const newSub: Submission = {
      id: `SUB${Date.now().toString().slice(-4)}`,
      picName: formPicName,
      picUnit: formPicUnit,
      picWhatsapp: formPicWhatsapp.replace(/[^0-9]/g, ""), // Keep numbers
      keperluan: formKeperluan,
      namaKegiatan: formNamaKegiatan,
      deskripsi: formDeskripsi,
      tanggalMulai: formTanggalMulai,
      tanggalSelesai: formTanggalSelesai,
      pengajuanDana: Number(formPengajuanDana),
      danaYangDigunakan: Number(formDanaYangDigunakan),
      status: SubmissionStatus.DI_ADMIN_TU, // Starts in TU Queue
      lampiran: {
        proposal: "simulated_proposal.pdf",
        rab: "simulated_rab.xlsx",
      },
      deadline: deadlineDate,
      statusDeadline,
    };

    onUpdateSubmissions([...submissions, newSub]);
    onAddAuditLog(
      "Tambah Data",
      "Administrasi Pengajuan",
      `Membuat berkas pengajuan baru: ${formNamaKegiatan} (Keperluan: ${formKeperluan})`
    );
    setShowAddModal(false);
    
    // Clear forms
    setFormNamaKegiatan("");
    setFormDeskripsi("");
    setFormPengajuanDana(0);
    setFormDanaYangDigunakan(0);
  };

  // WhatsApp automatic alert generator
  const getWhatsAppUrl = (sub: Submission) => {
    // Standard format PIC WhatsApp
    let phone = sub.picWhatsapp;
    if (phone.startsWith("0")) {
      phone = "62" + phone.slice(1);
    }
    if (!phone.startsWith("62")) {
      phone = "62" + phone;
    }

    const message = `Halo ${sub.picName},

Berkas kegiatan:
${sub.namaKegiatan}

Saat ini masih berstatus:
${sub.status}

Deadline penyelesaian:
${sub.deadline || "Belum Ditetapkan"}

Mohon segera melengkapi dan menyelesaikan berkas administrasi.

Terima kasih.

SMART CENDEKIA`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  // Filter & Search Calculations
  const filtered = submissions.filter((s) => {
    const matchesSearch =
      s.namaKegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.picName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "Semua" || s.keperluan === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
            Sistem Administrasi & Alur Pengajuan Anggaran
          </h2>
          <p className="text-xs text-gray-500">
            Kawal pengajuan logistik, klaim kesehatan, acara, LPJ, dan deadline pengajuan dana dhuafa Sekolah Cendekia BAZNAS.
          </p>
        </div>

        {userRole !== Role.VIEWER && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-90 text-white rounded-lg shadow-sm font-semibold text-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Tambah Pengajuan
          </button>
        )}
      </div>

      {/* Search Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-2xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Cari PIC atau kegiatan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B3D91] bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Jenis Keperluan:</span>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0B3D91] w-56"
          >
            <option value="Semua">Semua Keperluan</option>
            {Object.values(SubmissionType).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SUBMISSION WORKFLOW GRID-LIST */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 text-center text-gray-400 rounded-xl border border-gray-100">
            Tidak ada pengajuan terekam.
          </div>
        ) : (
          filtered.map((sub) => {
            return (
              <div
                key={sub.id}
                className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-4"
              >
                {/* Top Pic and Metadata Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-[#0B3D91]/10 text-[#0B3D91] rounded-full flex items-center justify-center font-bold text-xs">
                      {sub.picName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm leading-tight">{sub.namaKegiatan}</h4>
                      <span className="text-[10px] text-gray-400 font-medium">
                        PIC: <strong className="text-gray-700">{sub.picName}</strong> ({sub.picUnit}) | ID: {sub.id}
                      </span>
                    </div>
                  </div>

                  {/* Deadline system widget */}
                  {sub.deadline && (
                    <div className="flex items-center gap-2 bg-slate-50 px-2.5 py-1 rounded-lg border border-gray-100 text-[11px]">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      <span className="text-gray-500 font-medium">Deadline: {sub.deadline}</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          sub.statusDeadline === "Green"
                            ? "bg-emerald-500"
                            : sub.statusDeadline === "Yellow"
                            ? "bg-amber-400"
                            : "bg-rose-500 animate-pulse"
                        }`}
                        title={
                          sub.statusDeadline === "Green"
                            ? "Tepat waktu (Sisa > 7 hari)"
                            : sub.statusDeadline === "Yellow"
                            ? "Mendekati tenggat (3-7 hari)"
                            : "Terlambat / Krusial (< 3 hari)"
                        }
                      ></span>
                    </div>
                  )}
                </div>

                {/* Body Content Description & Budgets */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                  <div className="md:col-span-2">
                    <p className="font-semibold text-gray-500 mb-0.5 uppercase tracking-wider text-[9px] font-mono">
                      Deskripsi Keperluan ({sub.keperluan})
                    </p>
                    <p className="text-gray-700 leading-relaxed font-sans">{sub.deskripsi}</p>
                    <div className="flex gap-2 mt-2 font-mono text-[10px] text-gray-400">
                      <span>Mulai: {sub.tanggalMulai}</span>
                      <span>•</span>
                      <span>Selesai: {sub.tanggalSelesai}</span>
                    </div>
                  </div>

                  <div>
                    <p className="font-semibold text-gray-500 mb-0.5 uppercase tracking-wider text-[9px] font-mono">
                      Anggaran Dana
                    </p>
                    <p className="text-sm font-bold text-[#0B3D91]">
                      Pengajuan: Rp {sub.pengajuanDana.toLocaleString()}
                    </p>
                    {sub.danaYangDigunakan > 0 && (
                      <p className="text-xs text-emerald-600 font-semibold mt-0.5">
                        Terpakai: Rp {sub.danaYangDigunakan.toLocaleString()}
                      </p>
                    )}
                  </div>

                  {/* Attachment indicators */}
                  <div>
                    <p className="font-semibold text-gray-500 mb-1.5 uppercase tracking-wider text-[9px] font-mono">
                      Lampiran Pendukung
                    </p>
                    <div className="flex flex-col gap-1.5 text-[11px] font-mono">
                      {sub.lampiran.proposal && (
                        <button
                          type="button"
                          onClick={() => handleViewAttachment(sub, "proposal", sub.lampiran.proposal!)}
                          className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 cursor-pointer text-left font-medium w-fit"
                          title="Klik untuk meninjau / mengunduh Proposal"
                        >
                          <span>📄 Proposal</span>
                          <Eye className="h-2.5 w-2.5 text-gray-400 inline" />
                        </button>
                      )}
                      {sub.lampiran.rab && (
                        <button
                          type="button"
                          onClick={() => handleViewAttachment(sub, "rab", sub.lampiran.rab!)}
                          className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 cursor-pointer text-left font-medium w-fit"
                          title="Klik untuk meninjau / mengunduh RAB Anggaran"
                        >
                          <span>📊 RAB Anggaran</span>
                          <Eye className="h-2.5 w-2.5 text-gray-400 inline" />
                        </button>
                      )}
                      {sub.lampiran.lpj && (
                        <button
                          type="button"
                          onClick={() => handleViewAttachment(sub, "lpj", sub.lampiran.lpj!)}
                          className="text-emerald-600 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer text-left font-medium w-fit"
                          title="Klik untuk meninjau / mengunduh LPJ"
                        >
                          <span>📋 Berkas LPJ</span>
                          <Eye className="h-2.5 w-2.5 text-gray-400 inline" />
                        </button>
                      )}
                      {!sub.lampiran.proposal && !sub.lampiran.rab && !sub.lampiran.lpj && (
                        <span className="text-gray-400 italic text-[10px]">Belum ada lampiran</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Visual Workflow Steps Timeline */}
                <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 mt-2">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold mb-3">
                    ALUR PERSETUJUAN BERKAS
                  </p>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Visual workflow dots */}
                    <div className="flex items-center gap-1.5 flex-wrap flex-1 text-[11px] font-medium text-gray-500">
                      {workflowSteps.map((step, idx) => {
                        const isCurrent = sub.status === step;
                        const isPast = workflowSteps.indexOf(sub.status) > idx;

                        return (
                          <React.Fragment key={step}>
                            <div
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
                                isCurrent
                                  ? "bg-[#0B3D91] text-white border-[#0B3D91] shadow-xs scale-105 font-semibold"
                                  : isPast
                                  ? "bg-green-50 text-green-700 border-green-200"
                                  : "bg-white text-gray-400 border-gray-100"
                              }`}
                            >
                              {isPast ? (
                                <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                              ) : (
                                <span className="h-3.5 w-3.5 rounded-full bg-black/10 text-center text-[9px] flex items-center justify-center">
                                  {idx + 1}
                                </span>
                              )}
                              <span>{step}</span>
                            </div>
                            {idx < workflowSteps.length - 1 && (
                              <ChevronRight className="h-3 w-3 text-slate-300" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {/* Operational Action triggers */}
                    <div className="flex items-center gap-1.5">
                      {/* Demote Reset button */}
                      {sub.status !== SubmissionStatus.DRAFT && (
                        <button
                          onClick={() => handleDemoteOrReset(sub.id)}
                          className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-[10px] rounded"
                          title="Reset status ke Draft"
                        >
                          Reset
                        </button>
                      )}

                      {/* Promote next stage button */}
                      {sub.status !== SubmissionStatus.SELESAI && (
                        <button
                          onClick={() => handlePromoteStatus(sub.id)}
                          className={`px-3 py-1.5 font-bold text-[10px] rounded flex items-center gap-1 shadow-2xs ${
                            canAdvanceWorkflow(sub.status)
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white animate-pulse"
                              : "bg-slate-200 text-slate-400 cursor-not-allowed"
                          }`}
                          title={`Verifikasi alur lanjutan dari tahap ${sub.status}`}
                        >
                          <span>Verifikasi Setuju</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}

                      {/* WhatsApp Automatic Notification Trigger */}
                      <a
                        href={getWhatsAppUrl(sub)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] rounded flex items-center gap-1 shadow-2xs ml-1"
                        title="Kirim notifikasi otomatis ke WhatsApp PIC"
                      >
                        <Send className="h-3 w-3 fill-white" />
                        <span>Kirim Pengingat WA</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* TAMBAH PENGAJUAN DIALOG MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-2xl my-8 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Form Pengajuan Dana & Administrasi Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white hover:opacity-80">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateSubmission} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
              <h4 className="text-xs font-bold text-gray-800 border-b border-gray-100 pb-1 uppercase tracking-wider font-mono">
                1. Informasi Penanggung Jawab (PIC)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama PIC</label>
                  <input
                    type="text"
                    value={formPicName}
                    onChange={(e) => setFormPicName(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Unit Kerja PIC</label>
                  <select
                    value={formPicUnit}
                    onChange={(e) => setFormPicUnit(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  >
                    <option value="Tata Usaha">Tata Usaha</option>
                    <option value="Kurikulum">Kurikulum</option>
                    <option value="Kesiswaan">Kesiswaan</option>
                    <option value="Keasramaan">Keasramaan</option>
                    <option value="Keuangan">Keuangan</option>
                    <option value="Sarpras">Sarpras / Operasional</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nomor WhatsApp PIC</label>
                  <input
                    type="text"
                    placeholder="e.g. 0812..."
                    value={formPicWhatsapp}
                    onChange={(e) => setFormPicWhatsapp(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
              </div>

              <h4 className="text-xs font-bold text-gray-800 border-b border-gray-100 pb-1 pt-2 uppercase tracking-wider font-mono">
                2. Jenis Keperluan & Rincian Kegiatan
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Jenis Keperluan</label>
                  <select
                    value={formKeperluan}
                    onChange={(e) => setFormKeperluan(e.target.value as SubmissionType)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    {Object.values(SubmissionType).map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Kegiatan / Item Pengadaan</label>
                  <input
                    type="text"
                    placeholder="e.g. Pembelian ATK Kertas A4"
                    value={formNamaKegiatan}
                    onChange={(e) => setFormNamaKegiatan(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Abstraksi Deskripsi Kegiatan</label>
                  <textarea
                    rows={2}
                    placeholder="Tuliskan justifikasi singkat mengenai pengajuan..."
                    value={formDeskripsi}
                    onChange={(e) => setFormDeskripsi(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  ></textarea>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal Mulai Acara / Alokasi</label>
                  <input
                    type="date"
                    value={formTanggalMulai}
                    onChange={(e) => setFormTanggalMulai(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal Akhir Acara / Alokasi</label>
                  <input
                    type="date"
                    value={formTanggalSelesai}
                    onChange={(e) => setFormTanggalSelesai(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Jumlah Pengajuan Dana (Rupiah)</label>
                  <input
                    type="number"
                    value={formPengajuanDana}
                    onChange={(e) => setFormPengajuanDana(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Dana yang Digunakan (Rupiah)</label>
                  <input
                    type="number"
                    value={formDanaYangDigunakan}
                    onChange={(e) => setFormDanaYangDigunakan(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    placeholder="Isi nanti saat pelaporan LPJ"
                  />
                </div>
              </div>

              {/* Upload checklist */}
              <div className="bg-slate-50 p-4 rounded-lg border border-gray-100 text-xs">
                <p className="font-semibold text-gray-700 mb-2">Simulasi Upload Dokumen Terlampir:</p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-500 font-mono">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked />
                    <span>Upload Proposal Kegiatan</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" defaultChecked />
                    <span>Upload RAB Rencana Anggaran</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" disabled />
                    <span>Upload LPJ (Dilakukan nanti di akhir)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" disabled />
                    <span>Upload Bukti Transaksi</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-opacity-95 rounded"
                >
                  Ajukan Berkas TU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {activePreview && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-55 overflow-y-auto p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden flex flex-col h-[600px] animate-in zoom-in-95 duration-150 text-slate-800">
            {/* Header */}
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-200" />
                <div>
                  <h3 className="font-bold text-sm leading-tight">Peninjau Dokumen Resmi</h3>
                  <span className="text-[10px] text-blue-200 font-mono">Lampiran: {activePreview.fileName}</span>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setActivePreview(null)} 
                className="text-white hover:opacity-80 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Document body preview */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100/50">
              <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs relative font-sans text-xs text-slate-800 space-y-4">
                {/* School Kop Surat Header */}
                <div className="text-center border-b-2 border-gray-800 pb-4 relative">
                  <div className="absolute left-0 top-0 text-[#0B3D91] font-extrabold text-[15px] tracking-wider font-mono">
                    SCB
                  </div>
                  <h3 className="font-bold text-xs text-gray-900 uppercase tracking-tight">Sekolah Cendekia BAZNAS (SCB)</h3>
                  <p className="text-[9px] text-gray-500 font-medium">Sistem Administrasi Terpadu SMART CENDEKIA • Bogor, Indonesia</p>
                  <p className="text-[8px] text-gray-400 font-mono mt-0.5">Sertifikasi & Standar Akreditasi Pendidikan Unggul Berkelanjutan</p>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] bg-slate-50 p-3 rounded-lg border border-gray-150 font-mono">
                  <div>
                    <span className="text-gray-400">Nomor Dokumen:</span> <strong className="text-gray-700">SCB-{activePreview.fileType.toUpperCase()}-{activePreview.submission.id}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">Jenis Berkas:</span> <strong className="text-[#0B3D91]">{activePreview.fileType.toUpperCase()}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">Nama PIC:</span> <strong className="text-gray-700">{activePreview.submission.picName}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">Unit Pengaju:</span> <strong className="text-gray-700">{activePreview.submission.picUnit}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400">Status Alur:</span> <span className="bg-blue-100 text-[#0B3D91] px-1.5 py-0.5 rounded text-[9px] font-bold">{activePreview.submission.status}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Tanggal Mulai:</span> <strong className="text-gray-700">{activePreview.submission.tanggalMulai}</strong>
                  </div>
                </div>

                {/* Dynamic Contents depending on document type */}
                {activePreview.fileType === "proposal" && (
                  <div className="space-y-3 leading-relaxed">
                    <h4 className="font-bold text-xs text-gray-800 underline uppercase tracking-tight">
                      I. PROPOSAL KEGIATAN: {activePreview.submission.namaKegiatan}
                    </h4>
                    
                    <p className="font-semibold text-gray-400 text-[9px] uppercase font-mono tracking-wider">A. Abstraksi Kegiatan & Justifikasi</p>
                    <p className="text-gray-700 italic bg-slate-50 p-2.5 rounded border border-gray-150 leading-relaxed font-serif">
                      "{activePreview.submission.deskripsi}"
                    </p>

                    <p className="font-semibold text-gray-400 text-[9px] uppercase font-mono tracking-wider mt-3">B. Tujuan & Capaian Indikator Utama</p>
                    <ul className="list-disc pl-4 space-y-1.5 text-gray-600">
                      <li>Mengembangkan efisiensi pengelolaan program kerja pada unit <strong className="text-gray-700">{activePreview.submission.picUnit}</strong> secara transparan.</li>
                      <li>Kepatuhan penuh dan akuntabilitas dana beasiswa dhuafa binaan BAZNAS.</li>
                      <li>Mendukung kelancaran logistik dan kebutuhan murid dhuafa Sekolah Cendekia BAZNAS.</li>
                    </ul>

                    <p className="font-semibold text-gray-400 text-[9px] uppercase font-mono tracking-wider mt-3">C. Estimasi Anggaran Pengajuan</p>
                    <p className="text-gray-700 font-medium">
                      Total usulan dana yang diajukan untuk operasional kegiatan ini sebesar <strong className="text-[#0B3D91] text-sm font-mono">Rp {activePreview.submission.pengajuanDana.toLocaleString()}</strong>. Rincian pembelanjaan detail dapat ditinjau lebih lanjut pada lampiran berkas Rencana Anggaran Biaya (RAB) terpisah.
                    </p>
                  </div>
                )}

                {activePreview.fileType === "rab" && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-gray-800 underline uppercase tracking-tight">
                      I. RENCANA ANGGARAN BIAYA (RAB): {activePreview.submission.namaKegiatan}
                    </h4>
                    <p className="text-gray-600">
                      Berikut adalah estimasi itemized pembelanjaan alokasi pengajuan dana sebesar <strong className="text-gray-800 font-mono">Rp {activePreview.submission.pengajuanDana.toLocaleString()}</strong>:
                    </p>
                    
                    <table className="w-full text-left text-[10px] border-collapse border border-gray-200 rounded mt-2">
                      <thead>
                        <tr className="bg-slate-50 text-gray-600 font-bold border-b border-gray-200">
                          <th className="p-2 border-r border-gray-200">Item Pengeluaran</th>
                          <th className="p-2 border-r border-gray-200">Kategori Pos</th>
                          <th className="p-2">Estimasi Biaya (Rupiah)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150 bg-white">
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-medium">Biaya Operasional & Perlengkapan Teknis</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500 font-mono">PERLENGKAPAN</td>
                          <td className="p-2 font-mono text-gray-700">Rp {Math.round(activePreview.submission.pengajuanDana * 0.4).toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-medium">Konsumsi Peserta & Panitia Kegiatan</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500 font-mono">KONSUMSI</td>
                          <td className="p-2 font-mono text-gray-700">Rp {Math.round(activePreview.submission.pengajuanDana * 0.35).toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-medium">Transportasi, Logistik, & Biaya Cadangan</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500 font-mono">OPERASIONAL</td>
                          <td className="p-2 font-mono text-gray-700">Rp {(activePreview.submission.pengajuanDana - Math.round(activePreview.submission.pengajuanDana * 0.4) - Math.round(activePreview.submission.pengajuanDana * 0.35)).toLocaleString()}</td>
                        </tr>
                        <tr className="bg-slate-50 font-bold border-t-2 border-gray-300 text-[11px]">
                          <td colSpan={2} className="p-2 text-right border-r border-gray-200 uppercase font-mono text-gray-500">Total Akumulasi Dana:</td>
                          <td className="p-2 font-mono text-[#0B3D91] font-bold">Rp {activePreview.submission.pengajuanDana.toLocaleString()}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {activePreview.fileType === "lpj" && (
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-gray-800 underline uppercase tracking-tight">
                      I. LAPORAN PERTANGGUNGJAWABAN (LPJ): {activePreview.submission.namaKegiatan}
                    </h4>
                    
                    <div className="grid grid-cols-3 gap-2 text-center p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
                      <div>
                        <div className="text-[9px] text-emerald-600 font-mono uppercase">Dana Disetujui</div>
                        <div className="text-xs font-bold text-emerald-800 font-mono">Rp {activePreview.submission.pengajuanDana.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-emerald-600 font-mono uppercase">Realisasi Lapangan</div>
                        <div className="text-xs font-bold text-emerald-850 font-mono">Rp {activePreview.submission.danaYangDigunakan.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-emerald-600 font-mono uppercase">Sisa / Efisiensi</div>
                        <div className="text-xs font-bold text-emerald-900 font-mono">Rp {(activePreview.submission.pengajuanDana - activePreview.submission.danaYangDigunakan).toLocaleString()}</div>
                      </div>
                    </div>

                    <p className="text-[10px] font-semibold text-gray-400 uppercase font-mono tracking-wider mt-4">Rincian Pengeluaran Riil (Buku Kas):</p>
                    <table className="w-full text-left text-[10px] border-collapse border border-gray-200 rounded">
                      <thead>
                        <tr className="bg-slate-50 text-gray-600 font-bold border-b border-gray-200">
                          <th className="p-2 border-r border-gray-200">Pos Pengeluaran Riil</th>
                          <th className="p-2 border-r border-gray-200">Rincian Operasional</th>
                          <th className="p-2">Biaya Lapangan (Rupiah)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150 bg-white font-mono">
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-sans font-medium">Pembelanjaan Konsumsi Lapangan</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500">KONSUMSI - 38%</td>
                          <td className="p-2">Rp {Math.round(activePreview.submission.danaYangDigunakan * 0.38).toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-sans font-medium">Sewa Perlengkapan & ATK Kegiatan</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500">PERLENGKAPAN - 42%</td>
                          <td className="p-2">Rp {Math.round(activePreview.submission.danaYangDigunakan * 0.42).toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-2 border-r border-gray-150 font-sans font-medium">Biaya Transportasi & Administrasi</td>
                          <td className="p-2 border-r border-gray-150 text-gray-500">OPERASIONAL - SISA</td>
                          <td className="p-2">Rp {(activePreview.submission.danaYangDigunakan - Math.round(activePreview.submission.danaYangDigunakan * 0.38) - Math.round(activePreview.submission.danaYangDigunakan * 0.42)).toLocaleString()}</td>
                        </tr>
                        <tr className="bg-slate-50 font-bold border-t-2 border-gray-300 text-[11px]">
                          <td colSpan={2} className="p-2 text-right border-r border-gray-200 uppercase font-sans">Total Dana Terpakai LPJ:</td>
                          <td className="p-2 text-emerald-700">Rp {activePreview.submission.danaYangDigunakan.toLocaleString()}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Footer Signatures */}
                <div className="mt-8 pt-4 border-t border-dashed border-gray-200 flex justify-between items-center text-[8px] text-gray-400 font-mono">
                  <span>Sistem Otentikasi Administrasi SMART CENDEKIA v1.2</span>
                  <span>Ttd Elektronik Sah & Terintegrasi BAZNAS RI</span>
                </div>
              </div>
            </div>

            {/* Footer with actions */}
            <div className="bg-slate-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
              <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" />
                Sertifikasi Digital Terverifikasi
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-200 rounded cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadFile(activePreview.submission, activePreview.fileType, activePreview.fileName)}
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Berkas (.txt)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACCESS DENIED ALERT MODAL */}
      {showAccessDeniedModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-55 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-150 w-full max-w-md p-6 space-y-4 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-full">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-gray-900">Akses Lampiran Ditolak</h3>
                <span className="text-[10px] text-rose-500 font-mono">Keamanan Sistem Terpadu</span>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Maaf, Anda tidak memiliki hak wewenang akses untuk meninjau atau mengunduh dokumen lampiran pada pengajuan berkas ini.
            </p>

            <div className="bg-slate-50 p-3 rounded-lg border border-gray-200 text-[11px] space-y-1.5 font-mono">
              <div>
                <span className="text-gray-400">PIC Penanggung Jawab:</span> <strong className="text-gray-700 font-sans">{showAccessDeniedModal.picName}</strong>
              </div>
              <div>
                <span className="text-gray-400">Syarat Akses Peninjau:</span> <strong className="text-[#0B3D91] font-sans">Super Admin, Admin TU, atau PIC bersangkutan</strong>
              </div>
              <hr className="border-gray-200 my-1.5" />
              <div>
                <span className="text-gray-400">Peran Anda Saat Ini:</span> <span className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded font-bold">{userRole}</span>
              </div>
              <div>
                <span className="text-gray-400">Nama Pengguna Anda:</span> <span className="text-gray-700 font-sans">{currentUser}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowAccessDeniedModal(null)}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0B3D91] hover:bg-opacity-95 rounded-lg cursor-pointer"
              >
                Mengerti & Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
