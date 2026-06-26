import React, { useState } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  FileSpreadsheet,
  FileText,
  Upload,
  Eye,
  X,
  User,
  ShieldCheck,
  ChevronRight,
  Filter,
  History,
  Tag,
  Download,
  AlertCircle,
  Lock,
} from "lucide-react";
import { Student, Staff, Archive, Role } from "../types";

interface DatabaseTerpaduViewProps {
  activeSubMenu: string;
  students: Student[];
  staff: Staff[];
  archives: Archive[];
  userRole: Role;
  onUpdateStudents: (list: Student[]) => void;
  onUpdateStaff: (list: Staff[]) => void;
  onUpdateArchives: (list: Archive[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function DatabaseTerpaduView({
  activeSubMenu,
  students,
  staff,
  archives,
  userRole,
  onUpdateStudents,
  onUpdateStaff,
  onUpdateArchives,
  onAddAuditLog,
}: DatabaseTerpaduViewProps) {
  // Common states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState("Semua");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // Dialog States
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showExcelUploadModal, setShowExcelUploadModal] = useState(false);
  
  // Edit target trackers
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [viewingArchive, setViewingArchive] = useState<Archive | null>(null);
  const [historyStaff, setHistoryStaff] = useState<Staff | null>(null);

  // Student Form states
  const [studentForm, setStudentForm] = useState<Partial<Student>>({
    nisn: "",
    namaLengkap: "",
    jenisKelamin: "Laki-laki",
    tempatLahir: "",
    tanggalLahir: "",
    alamat: "",
    noHpOrangTua: "",
    namaAyah: "",
    namaIbu: "",
    kelas: "VII-A",
    statusSiswa: "Aktif",
    lampiran: {},
  });

  // Staff Form states
  const [staffForm, setStaffForm] = useState<Partial<Staff>>({
    id: "",
    namaLengkap: "",
    nuptk: "",
    nik: "",
    jabatan: "",
    unitKerja: "",
    pendidikanTerakhir: "",
    statusKepegawaian: "Kontrak",
    nomorHp: "",
    email: "",
    lampiran: {},
    riwayatPerubahan: [],
  });

  // Archive Form states
  const [archiveForm, setArchiveForm] = useState<Partial<Archive>>({
    kategori: "Surat Masuk",
    nama: "",
    tanggal: new Date().toISOString().split("T")[0],
    pengunggah: "Abdul Rozak, S.Hum.",
    tags: [],
    fileType: "pdf",
    keterangan: "",
  });

  const [tagInput, setTagInput] = useState("");

  // Role Protection Check: Hanya Super Admin dan Admin TU (Staf TU) yang bisa melihat & mengunggah/mengubah database
  const isAuthorized = userRole === Role.SUPER_ADMIN || userRole === Role.ADMIN_TU;
  const canModify = isAuthorized;

  // --- STUDENT HANDLERS ---
  const handleOpenAddStudent = () => {
    setStudentForm({
      nisn: "",
      namaLengkap: "",
      jenisKelamin: "Laki-laki",
      tempatLahir: "",
      tanggalLahir: "",
      alamat: "",
      noHpOrangTua: "",
      namaAyah: "",
      namaIbu: "",
      kelas: "VII-A",
      statusSiswa: "Aktif",
      lampiran: {},
    });
    setEditingIndex(null);
    setShowStudentModal(true);
  };

  const handleOpenEditStudent = (index: number) => {
    setStudentForm(students[index]);
    setEditingIndex(index);
    setShowStudentModal(true);
  };

  const handleDeleteStudent = (index: number) => {
    if (!window.confirm(`Hapus data siswa ${students[index].namaLengkap}?`)) return;
    const removed = students[index];
    const updated = [...students];
    updated.splice(index, 1);
    onUpdateStudents(updated);
    onAddAuditLog(
      "Hapus Data",
      "Data Siswa",
      `Menghapus data siswa: ${removed.namaLengkap} (NISN: ${removed.nisn})`
    );
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedList = [...students];
    const isNew = editingIndex === null;

    if (isNew) {
      updatedList.push(studentForm as Student);
      onAddAuditLog(
        "Tambah Data",
        "Data Siswa",
        `Menambahkan siswa baru: ${studentForm.namaLengkap} (NISN: ${studentForm.nisn})`
      );
    } else {
      updatedList[editingIndex!] = studentForm as Student;
      onAddAuditLog(
        "Edit Data",
        "Data Siswa",
        `Memperbarui profil siswa: ${studentForm.namaLengkap} (NISN: ${studentForm.nisn})`
      );
    }
    onUpdateStudents(updatedList);
    setShowStudentModal(false);
  };

  // --- STAFF HANDLERS ---
  const handleOpenAddStaff = () => {
    setStaffForm({
      id: `STF${Date.now().toString().slice(-4)}`,
      namaLengkap: "",
      nuptk: "",
      nik: "",
      jabatan: "",
      unitKerja: "",
      pendidikanTerakhir: "",
      statusKepegawaian: "Kontrak",
      nomorHp: "",
      email: "",
      lampiran: {},
      riwayatPerubahan: [],
    });
    setEditingIndex(null);
    setShowStaffModal(true);
  };

  const handleOpenEditStaff = (index: number) => {
    setStaffForm(staff[index]);
    setEditingIndex(index);
    setShowStaffModal(true);
  };

  const handleDeleteStaff = (index: number) => {
    if (!window.confirm(`Hapus data guru/tendik ${staff[index].namaLengkap}?`)) return;
    const removed = staff[index];
    const updated = [...staff];
    updated.splice(index, 1);
    onUpdateStaff(updated);
    onAddAuditLog(
      "Hapus Data",
      "Data Guru & Tendik",
      `Menghapus kepegawaian: ${removed.namaLengkap} (NIK: ${removed.nik})`
    );
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedList = [...staff];
    const isNew = editingIndex === null;

    if (isNew) {
      updatedList.push(staffForm as Staff);
      onAddAuditLog(
        "Tambah Data",
        "Data Guru & Tendik",
        `Menambahkan Guru/Tendik baru: ${staffForm.namaLengkap} (${staffForm.jabatan})`
      );
    } else {
      const oldObj = staff[editingIndex!];
      const changeLogs = [...(oldObj.riwayatPerubahan || [])];
      
      // Detect changes
      const timestamp = new Date().toISOString().split("T")[0];
      if (oldObj.nomorHp !== staffForm.nomorHp) {
        changeLogs.push(`${timestamp}: Nomor HP diubah ke ${staffForm.nomorHp}`);
      }
      if (oldObj.jabatan !== staffForm.jabatan) {
        changeLogs.push(`${timestamp}: Jabatan diubah ke ${staffForm.jabatan}`);
      }
      
      const newStaff = {
        ...(staffForm as Staff),
        riwayatPerubahan: changeLogs,
      };
      
      updatedList[editingIndex!] = newStaff;
      onAddAuditLog(
        "Edit Data",
        "Data Guru & Tendik",
        `Memperbarui data Guru/Tendik: ${staffForm.namaLengkap}`
      );
    }
    onUpdateStaff(updatedList);
    setShowStaffModal(false);
  };

  // --- ARCHIVE HANDLERS ---
  const handleOpenAddArchive = () => {
    setArchiveForm({
      kategori: "Surat Masuk",
      nama: "",
      tanggal: new Date().toISOString().split("T")[0],
      pengunggah: "Abdul Rozak, S.Hum.",
      tags: [],
      fileType: "pdf",
      keterangan: "",
    });
    setTagInput("");
    setEditingIndex(null);
    setShowArchiveModal(true);
  };

  const handleDeleteArchive = (index: number) => {
    if (!window.confirm(`Hapus dokumen arsip ${archives[index].nama}?`)) return;
    const removed = archives[index];
    const updated = [...archives];
    updated.splice(index, 1);
    onUpdateArchives(updated);
    onAddAuditLog(
      "Hapus Data",
      "Arsip Digital",
      `Menghapus dokumen arsip: ${removed.nama} (${removed.kategori})`
    );
  };

  const handleSaveArchive = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedList = [...archives];
    const newArchive: Archive = {
      id: `ARC${Date.now().toString().slice(-4)}`,
      kategori: archiveForm.kategori || "Surat Masuk",
      nama: archiveForm.nama || "Dokumen Tanpa Judul",
      tanggal: archiveForm.tanggal || new Date().toISOString().split("T")[0],
      pengunggah: "Abdul Rozak, S.Hum.",
      tags: archiveForm.tags || [],
      fileType: archiveForm.fileType || "pdf",
      keterangan: archiveForm.keterangan || "",
      fileUrl: "simulated_scanned_document.pdf"
    };

    updatedList.push(newArchive);
    onUpdateArchives(updatedList);
    onAddAuditLog(
      "Tambah Data",
      "Arsip Digital",
      `Mengunggah dokumen baru: ${newArchive.nama} (Kategori: ${newArchive.kategori})`
    );
    setShowArchiveModal(false);
  };

  // Tag Helpers
  const addTag = () => {
    if (tagInput.trim() && !archiveForm.tags?.includes(tagInput.trim())) {
      setArchiveForm({
        ...archiveForm,
        tags: [...(archiveForm.tags || []), tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const removeTag = (indexToRemove: number) => {
    setArchiveForm({
      ...archiveForm,
      tags: (archiveForm.tags || []).filter((_, i) => i !== indexToRemove),
    });
  };

  // Mass Excel simulation
  const handleSimulateExcelUpload = () => {
    const mockNewStaff: Staff[] = [
      {
        id: "STF_EXCEL1",
        namaLengkap: "Hana Nabila, S.Pd.",
        nuptk: "2233445566778899",
        nik: "3201992288337744",
        jabatan: "Guru Bahasa Inggris",
        unitKerja: "Kurikulum",
        pendidikanTerakhir: "S1 Sastra Inggris",
        statusKepegawaian: "GTY",
        nomorHp: "081299008811",
        email: "hana.nabila@cendekiabaznas.sch.id",
        lampiran: { sk: "SK_Hana_SIPLah.pdf" },
      },
      {
        id: "STF_EXCEL2",
        namaLengkap: "Imam Syuhada, M.Ag.",
        nuptk: "8877665544332211",
        nik: "3201445588990022",
        jabatan: "Guru Pendidikan Agama & Al-Quran",
        unitKerja: "Kesiswaan & Keasramaan",
        pendidikanTerakhir: "S2 Studi Agama",
        statusKepegawaian: "Honorer",
        nomorHp: "085699331122",
        email: "imam.syuhada@cendekiabaznas.sch.id",
        lampiran: {},
      },
    ];

    onUpdateStaff([...staff, ...mockNewStaff]);
    onAddAuditLog(
      "Tambah Data",
      "Data Guru & Tendik",
      "Mengimpor massal 2 data Guru Baru via Excel (Hana Nabila & Imam Syuhada)"
    );
    setShowExcelUploadModal(false);
  };

  // Simulated Exports
  const triggerExport = (format: "Excel" | "PDF", module: string) => {
    alert(`[Simulasi Ekspor] Berhasil mengekspor data ${module} dalam format ${format}.\nBerkas sedang disiapkan untuk diunduh.`);
    onAddAuditLog(
      "Export Data",
      module,
      `Mengekspor rekapitulasi data ${module} ke format ${format}.`
    );
  };

  // Filter & Search Calculations
  const filteredStudents = students.filter((s) => {
    const matchSearch =
      s.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nisn.includes(searchQuery) ||
      s.alamat.toLowerCase().includes(searchQuery.toLowerCase());
    const matchClass = filterClass === "Semua" || s.kelas === filterClass;
    const matchStatus = filterStatus === "Semua" || s.statusSiswa === filterStatus;
    return matchSearch && matchClass && matchStatus;
  });

  const filteredStaff = staff.filter((s) => {
    const matchSearch =
      s.namaLengkap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nik.includes(searchQuery) ||
      s.jabatan.toLowerCase().includes(searchQuery.toLowerCase());
    const matchUnit = filterClass === "Semua" || s.unitKerja === filterClass; // Recycles dropdown
    return matchSearch && matchUnit;
  });

  const filteredArchives = archives.filter((a) => {
    const matchSearch =
      a.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCat = filterCategory === "Semua" || a.kategori === filterCategory;
    return matchSearch && matchCat;
  });

  if (!isAuthorized) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <div className="bg-white border border-gray-150 rounded-2xl p-8 max-w-2xl mx-auto shadow-sm text-center space-y-6 mt-12">
          <div className="mx-auto w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-500">
            <Lock className="h-8 w-8" />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-gray-900 tracking-tight">Akses Database Dibatasi</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
              Sesuai dengan kebijakan privasi dan keamanan data Sekolah Cendekia BAZNAS, akses peninjauan dan pengunggahan berkas 
              <strong> Data Siswa</strong>, <strong>Data Guru & Tendik</strong>, serta <strong>Arsip Digital</strong> dibatasi secara ketat.
            </p>
          </div>

          <div className="bg-slate-50 border border-gray-150 rounded-xl p-4 max-w-md mx-auto text-xs space-y-2 font-mono text-left">
            <div className="flex justify-between">
              <span className="text-gray-400">Hak Akses yang Diperlukan:</span>
              <span className="text-[#0B3D91] font-bold">Super Admin / Staf TU</span>
            </div>
            <div className="flex justify-between border-t border-gray-150 pt-2 mt-2">
              <span className="text-gray-400">Peran Anda Saat Ini:</span>
              <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">{userRole}</span>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 italic">
            *Gunakan opsi "Hak Akses Pengguna" di bagian menu samping (Sidebar) untuk mengganti peran ke <strong>Super Admin</strong> atau <strong>Admin TU</strong> untuk meninjau atau mengunggah data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header View */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 font-sans tracking-tight">
            Database Terpadu Sekolah Cendekia BAZNAS
          </h2>
          <p className="text-xs text-gray-500">
            {activeSubMenu === "siswa" && "Pusat verifikasi NISN, KK, Akta, dan administrasi profil santri dhuafa."}
            {activeSubMenu === "guru" && "Manajemen SK, Ijazah, NIK, dan log perubahan data kepegawaian."}
            {activeSubMenu === "arsip" && "Gudang arsip digital multi-kategori, penelusuran, dan preview berkas."}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeSubMenu === "siswa" && canModify && (
            <button
              onClick={handleOpenAddStudent}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Plus className="h-4 w-4" />
              Tambah Siswa
            </button>
          )}

          {activeSubMenu === "guru" && canModify && (
            <>
              <button
                onClick={() => setShowExcelUploadModal(true)}
                className="px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-2xs flex items-center gap-1.5 transition-all"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                Upload Massal Excel
              </button>
              <button
                onClick={handleOpenAddStaff}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
              >
                <Plus className="h-4 w-4" />
                Tambah Guru/Tendik
              </button>
            </>
          )}

          {activeSubMenu === "arsip" && canModify && (
            <button
              onClick={handleOpenAddArchive}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
            >
              <Upload className="h-4 w-4" />
              Unggah Arsip Digital
            </button>
          )}

          {/* Excel / PDF Exporters */}
          <button
            onClick={() => triggerExport("Excel", activeSubMenu === "siswa" ? "Data Siswa" : activeSubMenu === "guru" ? "Data Guru" : "Arsip Digital")}
            className="px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-2xs flex items-center gap-1 transition-all"
            title="Ekspor ke Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel</span>
          </button>
          <button
            onClick={() => triggerExport("PDF", activeSubMenu === "siswa" ? "Data Siswa" : activeSubMenu === "guru" ? "Data Guru" : "Arsip Digital")}
            className="px-3 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-2xs flex items-center gap-1 transition-all"
            title="Ekspor ke PDF"
          >
            <FileText className="h-4 w-4 text-red-600" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-2xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </span>
          <input
            type="text"
            placeholder="Cari kata kunci..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B3D91] focus:border-transparent bg-slate-50/50"
          />
        </div>

        {/* Submodule Specific Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {activeSubMenu === "siswa" && (
            <>
              <div className="flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-xs text-gray-500">Kelas:</span>
              </div>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0B3D91]"
              >
                <option value="Semua">Semua Kelas</option>
                <option value="VII-A">VII-A</option>
                <option value="VII-B">VII-B</option>
                <option value="VIII-B">VIII-B</option>
                <option value="IX-A">IX-A</option>
                <option value="IX-B">IX-B</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0B3D91]"
              >
                <option value="Semua">Semua Status</option>
                <option value="Aktif">Aktif</option>
                <option value="Lulus">Lulus</option>
                <option value="Pindah">Pindah</option>
              </select>
            </>
          )}

          {activeSubMenu === "guru" && (
            <>
              <span className="text-xs text-gray-500">Unit Kerja:</span>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0B3D91]"
              >
                <option value="Semua">Semua Unit</option>
                <option value="Tata Usaha">Tata Usaha</option>
                <option value="Kurikulum">Kurikulum</option>
                <option value="Keuangan">Keuangan</option>
                <option value="Manajemen Sekolah">Manajemen</option>
              </select>
            </>
          )}

          {activeSubMenu === "arsip" && (
            <>
              <span className="text-xs text-gray-500">Kategori:</span>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg p-2 focus:ring-1 focus:ring-[#0B3D91] w-48"
              >
                <option value="Semua">Semua Kategori</option>
                <option value="Surat Masuk">Surat Masuk</option>
                <option value="Surat Keluar">Surat Keluar</option>
                <option value="SK">SK Yayasan/Sekolah</option>
                <option value="SOP">SOP Prosedur</option>
                <option value="Kontrak">Kontrak/MOU</option>
                <option value="Dokumen BOS">Dokumen BOS</option>
                <option value="Dokumen PIP">Dokumen PIP</option>
                <option value="Dokumen DAPODIK">Dokumen DAPODIK</option>
                <option value="Dokumen Akreditasi">Dokumen Akreditasi</option>
              </select>
            </>
          )}
        </div>
      </div>

      {/* --- SUB-VIEW 1: DATA SISWA TABLE --- */}
      {activeSubMenu === "siswa" && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-100 text-gray-600 text-xs font-mono font-semibold uppercase">
                  <th className="p-4">NISN</th>
                  <th className="p-4">Nama Lengkap</th>
                  <th className="p-4">Kelas</th>
                  <th className="p-4">Alamat & HP</th>
                  <th className="p-4">Orang Tua</th>
                  <th className="p-4">Lampiran Terunggah</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-400">
                      Tidak ada data siswa ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s, idx) => (
                    <tr key={s.nisn} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-semibold text-gray-700">{s.nisn}</td>
                      <td className="p-4 font-semibold text-gray-900">
                        <div>
                          {s.namaLengkap}
                          <span className="text-[10px] text-gray-400 ml-1.5">({s.jenisKelamin === "Laki-laki" ? "L" : "P"})</span>
                        </div>
                        <span className="text-[10px] text-gray-400">{s.tempatLahir}, {s.tanggalLahir}</span>
                      </td>
                      <td className="p-4">
                        <span className="bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px]">
                          {s.kelas}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="max-w-xs truncate text-gray-600" title={s.alamat}>{s.alamat}</p>
                        <span className="text-[10px] text-gray-400 font-mono">{s.noHpOrangTua}</span>
                      </td>
                      <td className="p-4 text-gray-600">
                        <p>Ayah: {s.namaAyah || "-"}</p>
                        <p>Ibu: {s.namaIbu || "-"}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {s.lampiran.aktaKelahiran && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1.5 py-0.5 text-[9px] font-medium flex items-center gap-0.5" title={s.lampiran.aktaKelahiran}>
                              Akta 
                            </span>
                          )}
                          {s.lampiran.kartuKeluarga && (
                            <span className="bg-purple-50 text-purple-700 border border-purple-200 rounded px-1.5 py-0.5 text-[9px] font-medium flex items-center gap-0.5" title={s.lampiran.kartuKeluarga}>
                              KK
                            </span>
                          )}
                          {s.lampiran.raport && (
                            <span className="bg-amber-50 text-amber-700 border border-amber-200 rounded px-1.5 py-0.5 text-[9px] font-medium flex items-center gap-0.5" title={s.lampiran.raport}>
                              Raport
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          s.statusSiswa === "Aktif" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                        }`}>
                          {s.statusSiswa}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEditStudent(students.findIndex(st => st.nisn === s.nisn))}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
                            title="Edit Data"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          {canModify && (
                            <button
                              onClick={() => handleDeleteStudent(students.findIndex(st => st.nisn === s.nisn))}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded"
                              title="Hapus Data"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- SUB-VIEW 2: DATA GURU & TENDIK TABLE --- */}
      {activeSubMenu === "guru" && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-100 text-gray-600 text-xs font-mono font-semibold uppercase">
                  <th className="p-4">Identitas Resmi</th>
                  <th className="p-4">Nama & NUPTK</th>
                  <th className="p-4">Jabatan / Unit</th>
                  <th className="p-4">Status & Pendidikan</th>
                  <th className="p-4">Kontak & Email</th>
                  <th className="p-4 text-center">SK & Berkas</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-xs">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      Tidak ada data guru/staf ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((g, idx) => (
                    <tr key={g.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono">
                        <div className="font-semibold text-gray-800">{g.id}</div>
                        <span className="text-[10px] text-gray-400">NIK: {g.nik}</span>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-gray-900">{g.namaLengkap}</div>
                        <span className="text-[10px] text-gray-500 font-mono">NUPTK: {g.nuptk || "Belum Ada"}</span>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-gray-700">{g.jabatan}</div>
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {g.unitKerja}
                        </span>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-gray-800">{g.statusKepegawaian}</p>
                        <span className="text-[10px] text-gray-400">{g.pendidikanTerakhir}</span>
                      </td>
                      <td className="p-4 font-mono text-gray-600">
                        <p>{g.nomorHp}</p>
                        <span className="text-[10px] text-gray-400 underline">{g.email}</span>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex justify-center gap-1">
                          {g.lampiran.sk && (
                            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 rounded px-1 text-[9px] font-medium" title={g.lampiran.sk}>SK</span>
                          )}
                          {g.lampiran.ijazah && (
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 rounded px-1 text-[9px] font-medium" title={g.lampiran.ijazah}>Ijazah</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setHistoryStaff(g);
                              setShowHistoryModal(true);
                            }}
                            className="p-1.5 text-slate-500 hover:text-[#0B3D91] hover:bg-slate-100 rounded"
                            title="Riwayat Perubahan"
                          >
                            <History className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEditStaff(staff.findIndex(st => st.id === g.id))}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded"
                            title="Edit"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          {canModify && (
                            <button
                              onClick={() => handleDeleteStaff(staff.findIndex(st => st.id === g.id))}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- SUB-VIEW 3: ARSIP DIGITAL TABLE --- */}
      {activeSubMenu === "arsip" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Document list card grid */}
          <div className="md:col-span-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-gray-100 text-gray-600 font-mono font-semibold uppercase">
                  <th className="p-4">Kategori Dokumen</th>
                  <th className="p-4">Nama Dokumen / Keterangan</th>
                  <th className="p-4">Diunggah Pada</th>
                  <th className="p-4">Pengunggah</th>
                  <th className="p-4">Tagging</th>
                  <th className="p-4 text-center">Format</th>
                  <th className="p-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredArchives.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-400">
                      Tidak ada arsip digital ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredArchives.map((a, idx) => (
                    <tr key={a.id} className="hover:bg-slate-50/50">
                      <td className="p-4">
                        <span className="bg-[#0B3D91]/10 text-[#0B3D91] font-bold px-2 py-0.5 rounded text-[10px]">
                          {a.kategori}
                        </span>
                      </td>
                      <td className="p-4 font-medium text-gray-900 max-w-sm">
                        <div className="font-semibold">{a.nama}</div>
                        <p className="text-[10px] text-gray-400 italic font-normal mt-0.5">{a.keterangan || "Tidak ada deskripsi."}</p>
                      </td>
                      <td className="p-4 font-mono text-gray-500">{a.tanggal}</td>
                      <td className="p-4 text-gray-600">{a.pengunggah}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-1">
                          {a.tags.map((t, tIdx) => (
                            <span key={tIdx} className="bg-slate-100 text-slate-600 border border-slate-200 rounded-full px-2 py-0.5 text-[9px] flex items-center gap-0.5">
                              <Tag className="h-2 w-2 text-slate-400" />
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-1.5 py-0.5 rounded uppercase font-mono font-bold text-[9px] ${
                          a.fileType === "pdf" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                        }`}>
                          {a.fileType}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingArchive(a)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded flex items-center gap-1"
                            title="Preview Dokumen"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={`#download_${a.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              triggerExport("Excel", `Download file ${a.nama}`);
                            }}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded"
                            title="Download File"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                          {canModify && (
                            <button
                              onClick={() => handleDeleteArchive(archives.findIndex(ar => ar.id === a.id))}
                              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- STUDENT ADD/EDIT DIALOG MODAL --- */}
      {showStudentModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-2xl my-8 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingIndex === null ? "Tambah Siswa Baru" : "Edit Profil Siswa"}
              </h3>
              <button onClick={() => setShowStudentModal(false)} className="text-white hover:opacity-80">✕</button>
            </div>
            <form onSubmit={handleSaveStudent} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">NISN (10 Digit)</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={studentForm.nisn}
                    onChange={(e) => setStudentForm({ ...studentForm, nisn: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={studentForm.namaLengkap}
                    onChange={(e) => setStudentForm({ ...studentForm, namaLengkap: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Jenis Kelamin</label>
                  <select
                    value={studentForm.jenisKelamin}
                    onChange={(e) => setStudentForm({ ...studentForm, jenisKelamin: e.target.value as any })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Kelas</label>
                  <select
                    value={studentForm.kelas}
                    onChange={(e) => setStudentForm({ ...studentForm, kelas: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="VII-A">VII-A</option>
                    <option value="VII-B">VII-B</option>
                    <option value="VIII-A">VIII-A</option>
                    <option value="VIII-B">VIII-B</option>
                    <option value="IX-A">IX-A</option>
                    <option value="IX-B">IX-B</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tempat Lahir</label>
                  <input
                    type="text"
                    value={studentForm.tempatLahir}
                    onChange={(e) => setStudentForm({ ...studentForm, tempatLahir: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={studentForm.tanggalLahir}
                    onChange={(e) => setStudentForm({ ...studentForm, tanggalLahir: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Alamat Rumah Lengkap</label>
                  <textarea
                    rows={2}
                    value={studentForm.alamat}
                    onChange={(e) => setStudentForm({ ...studentForm, alamat: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  ></textarea>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nomor WhatsApp Orang Tua</label>
                  <input
                    type="text"
                    placeholder="e.g. 081234..."
                    value={studentForm.noHpOrangTua}
                    onChange={(e) => setStudentForm({ ...studentForm, noHpOrangTua: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Ayah Kandung</label>
                  <input
                    type="text"
                    value={studentForm.namaAyah}
                    onChange={(e) => setStudentForm({ ...studentForm, namaAyah: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Ibu Kandung</label>
                  <input
                    type="text"
                    value={studentForm.namaIbu}
                    onChange={(e) => setStudentForm({ ...studentForm, namaIbu: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Status Keaktifan</label>
                  <select
                    value={studentForm.statusSiswa}
                    onChange={(e) => setStudentForm({ ...studentForm, statusSiswa: e.target.value as any })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Lulus">Lulus</option>
                    <option value="Pindah">Pindah</option>
                    <option value="Keluar">Keluar</option>
                  </select>
                </div>
              </div>

              {/* Uploads simulation section */}
              <div className="border-t border-gray-100 pt-3">
                <h4 className="text-xs font-bold text-gray-800 mb-2">Unggah Dokumen Pendukung (Simulasi)</h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 border border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center bg-slate-50/50">
                    <span className="text-[10px] text-gray-500 mb-1">Akta Kelahiran</span>
                    <button
                      type="button"
                      onClick={() => setStudentForm({ ...studentForm, lampiran: { ...studentForm.lampiran, aktaKelahiran: "akta_terunggah.pdf" } })}
                      className="px-2 py-1 bg-[#0B3D91]/10 text-[#0B3D91] hover:bg-[#0B3D91]/25 text-[10px] rounded font-semibold flex items-center gap-1"
                    >
                      <Upload className="h-3 w-3" /> {studentForm.lampiran?.aktaKelahiran ? "Ganti File" : "Upload"}
                    </button>
                    {studentForm.lampiran?.aktaKelahiran && <span className="text-[9px] text-emerald-600 mt-1">✓ Berhasil</span>}
                  </div>

                  <div className="p-3 border border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center bg-slate-50/50">
                    <span className="text-[10px] text-gray-500 mb-1">Kartu Keluarga</span>
                    <button
                      type="button"
                      onClick={() => setStudentForm({ ...studentForm, lampiran: { ...studentForm.lampiran, kartuKeluarga: "kk_terunggah.pdf" } })}
                      className="px-2 py-1 bg-[#0B3D91]/10 text-[#0B3D91] hover:bg-[#0B3D91]/25 text-[10px] rounded font-semibold flex items-center gap-1"
                    >
                      <Upload className="h-3 w-3" /> {studentForm.lampiran?.kartuKeluarga ? "Ganti File" : "Upload"}
                    </button>
                    {studentForm.lampiran?.kartuKeluarga && <span className="text-[9px] text-emerald-600 mt-1">✓ Berhasil</span>}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- STAFF ADD/EDIT DIALOG MODAL --- */}
      {showStaffModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-2xl my-8 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingIndex === null ? "Tambah Guru & Tendik Baru" : "Edit Profil Kepegawaian"}
              </h3>
              <button onClick={() => setShowStaffModal(false)} className="text-white hover:opacity-80">✕</button>
            </div>
            <form onSubmit={handleSaveStaff} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">ID Pegawai</label>
                  <input
                    type="text"
                    value={staffForm.id}
                    className="w-full text-xs border border-gray-200 rounded p-2 bg-gray-50 font-mono"
                    readOnly
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Lengkap & Gelar</label>
                  <input
                    type="text"
                    value={staffForm.namaLengkap}
                    onChange={(e) => setStaffForm({ ...staffForm, namaLengkap: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">NIK (16 Digit KTP)</label>
                  <input
                    type="text"
                    maxLength={16}
                    value={staffForm.nik}
                    onChange={(e) => setStaffForm({ ...staffForm, nik: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">NUPTK (Jika Ada)</label>
                  <input
                    type="text"
                    value={staffForm.nuptk}
                    onChange={(e) => setStaffForm({ ...staffForm, nuptk: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Jabatan Fungsional</label>
                  <input
                    type="text"
                    placeholder="e.g. Guru Matematika / Wakasek"
                    value={staffForm.jabatan}
                    onChange={(e) => setStaffForm({ ...staffForm, jabatan: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Unit Kerja Utama</label>
                  <select
                    value={staffForm.unitKerja}
                    onChange={(e) => setStaffForm({ ...staffForm, unitKerja: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  >
                    <option value="">Pilih Unit...</option>
                    <option value="Tata Usaha">Tata Usaha</option>
                    <option value="Kurikulum">Kurikulum</option>
                    <option value="Kesiswaan">Kesiswaan</option>
                    <option value="Keasramaan">Keasramaan</option>
                    <option value="Keuangan">Keuangan</option>
                    <option value="Manajemen Sekolah">Manajemen Sekolah</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Pendidikan Terakhir</label>
                  <input
                    type="text"
                    placeholder="e.g. S1 Kependidikan"
                    value={staffForm.pendidikanTerakhir}
                    onChange={(e) => setStaffForm({ ...staffForm, pendidikanTerakhir: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Status Kepegawaian</label>
                  <select
                    value={staffForm.statusKepegawaian}
                    onChange={(e) => setStaffForm({ ...staffForm, statusKepegawaian: e.target.value as any })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="PNS">PNS (Aparatur Sipil Negara)</option>
                    <option value="GTY">GTY (Guru Tetap Yayasan)</option>
                    <option value="PTY">PTY (Pegawai Tetap Yayasan)</option>
                    <option value="Honorer">Guru Honorer</option>
                    <option value="Kontrak">Staf Kontrak</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nomor HP / WhatsApp</label>
                  <input
                    type="text"
                    value={staffForm.nomorHp}
                    onChange={(e) => setStaffForm({ ...staffForm, nomorHp: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Email Sekolah / Pribadi</label>
                  <input
                    type="email"
                    value={staffForm.email}
                    onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowStaffModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- REKAP RIWAYAT KEPEGAWAIAN MODAL --- */}
      {showHistoryModal && historyStaff && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-xs flex items-center gap-1.5">
                <History className="h-4 w-4" /> Riwayat Audit Data Guru
              </h3>
              <button onClick={() => setShowHistoryModal(false)} className="text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs font-semibold text-gray-800">
                Log Perubahan Resmi: <strong className="text-[#0B3D91]">{historyStaff.namaLengkap}</strong>
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(!historyStaff.riwayatPerubahan || historyStaff.riwayatPerubahan.length === 0) ? (
                  <p className="text-xs text-gray-400 italic text-center py-4">Belum ada riwayat perubahan terekam.</p>
                ) : (
                  historyStaff.riwayatPerubahan.map((log, idx) => (
                    <div key={idx} className="p-2 bg-slate-50 border-l-2 border-[#0B3D91] rounded text-[11px] text-gray-700 font-mono">
                      {log}
                    </div>
                  ))
                )}
              </div>
              <div className="text-right">
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0B3D91] rounded hover:bg-opacity-90"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD ARSIP DIGITAL MODAL --- */}
      {showArchiveModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Unggah Dokumen Baru ke Arsip Digital</h3>
              <button onClick={() => setShowArchiveModal(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleSaveArchive} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Kategori Dokumen</label>
                <select
                  value={archiveForm.kategori}
                  onChange={(e) => setArchiveForm({ ...archiveForm, kategori: e.target.value as any })}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                >
                  <option value="Surat Masuk">Surat Masuk</option>
                  <option value="Surat Keluar">Surat Keluar</option>
                  <option value="SK">SK Yayasan / Kepala Sekolah</option>
                  <option value="SOP">SOP Sekolah</option>
                  <option value="Kontrak">Kontrak / Perjanjian Kerja</option>
                  <option value="Dokumen BOS">Dokumen BOS</option>
                  <option value="Dokumen PIP">Dokumen PIP</option>
                  <option value="Dokumen DAPODIK">Dokumen DAPODIK</option>
                  <option value="Dokumen Akreditasi">Dokumen Akreditasi</option>
                  <option value="Dokumen Yayasan">Dokumen Yayasan</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama / Judul Dokumen Resmi</label>
                <input
                  type="text"
                  placeholder="e.g. Surat Penyaluran BOS Tahap 1"
                  value={archiveForm.nama}
                  onChange={(e) => setArchiveForm({ ...archiveForm, nama: e.target.value })}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal Terbit Berkas</label>
                  <input
                    type="date"
                    value={archiveForm.tanggal}
                    onChange={(e) => setArchiveForm({ ...archiveForm, tanggal: e.target.value })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Format File Fisik</label>
                  <select
                    value={archiveForm.fileType}
                    onChange={(e) => setArchiveForm({ ...archiveForm, fileType: e.target.value as any })}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="pdf">PDF (Dokumen Terpindai)</option>
                    <option value="docx">Word (DOCX)</option>
                    <option value="xlsx">Excel (XLSX)</option>
                    <option value="jpg">Gambar (JPG)</option>
                    <option value="png">Gambar (PNG)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Keterangan / Abstraksi Singkat</label>
                <textarea
                  rows={2}
                  placeholder="Ketik keterangan mengenai nomor surat atau tujuan..."
                  value={archiveForm.keterangan}
                  onChange={(e) => setArchiveForm({ ...archiveForm, keterangan: e.target.value })}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                ></textarea>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Tagging (Keyword Pencarian)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Kurikulum (Tekan Tambah)"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="flex-1 text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3 bg-slate-100 hover:bg-slate-200 rounded text-xs text-slate-700 font-semibold border border-slate-200"
                  >
                    Tambah
                  </button>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {archiveForm.tags?.map((t, idx) => (
                    <span key={idx} className="bg-[#0B3D91]/10 text-[#0B3D91] px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1">
                      {t}
                      <button type="button" onClick={() => removeTag(idx)} className="text-red-500 font-bold hover:text-red-700">✕</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 border border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center bg-slate-50/50">
                <Upload className="h-6 w-6 text-slate-400 mb-1" />
                <span className="text-xs text-gray-500 font-medium">Klik untuk Pilih Dokumen Sekolah</span>
                <span className="text-[10px] text-gray-400 mt-0.5">Maksimal ukuran berkas 10MB</span>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowArchiveModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded"
                >
                  Mulai Pengarsipan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EXCEL MASS UPLOAD SIMULATOR MODAL --- */}
      {showExcelUploadModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Simulasi Impor Massal Excel</h3>
              <button onClick={() => setShowExcelUploadModal(false)} className="text-white">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3 p-3 bg-blue-50 border-l-4 border-blue-500 rounded text-xs text-blue-700">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Format Excel Standar</p>
                  <p className="mt-0.5">Sistem akan membaca kolom NIK, NUPTK, Nama, Jabatan, Unit Kerja, dan Email dari template Excel Cendekia.</p>
                </div>
              </div>
              <div className="p-6 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center bg-slate-50">
                <FileSpreadsheet className="h-10 w-10 text-emerald-600 mb-2" />
                <p className="text-xs font-bold text-gray-800">template_guru_baru_2026.xlsx</p>
                <p className="text-[10px] text-gray-400 mt-1">Ready to parse (2 Records detected)</p>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowExcelUploadModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  onClick={handleSimulateExcelUpload}
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded shadow-xs flex items-center gap-1"
                >
                  Mulai Parse & Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- LIVE INTERACTIVE DOCUMENT PREVIEWER OVERLAY --- */}
      {viewingArchive && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Top Bar */}
            <div className="bg-slate-900 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="bg-[#0B3D91] text-white px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase">
                  {viewingArchive.fileType}
                </span>
                <div>
                  <h3 className="font-bold text-sm leading-tight">{viewingArchive.nama}</h3>
                  <span className="text-[10px] text-gray-400 block mt-0.5">
                    Kategori: {viewingArchive.kategori} | Diunggah oleh: {viewingArchive.pengunggah}
                  </span>
                </div>
              </div>
              <button onClick={() => setViewingArchive(null)} className="text-white hover:text-red-500 text-lg font-bold">
                ✕
              </button>
            </div>

            {/* Document body preview simulation */}
            <div className="flex-1 bg-slate-100 p-8 flex items-center justify-center overflow-y-auto">
              <div className="bg-white rounded shadow-xl max-w-2xl w-full p-12 min-h-[70vh] border border-gray-200 relative flex flex-col justify-between">
                {/* School Header Letterhead */}
                <div>
                  <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4 mb-6">
                    <div className="text-left">
                      <h4 className="font-bold text-gray-900 text-sm tracking-wide uppercase">SEKOLAH CENDEKIA BAZNAS BOGOR</h4>
                      <p className="text-[9px] text-gray-500 font-mono">Jl. Raya Cemplang No. 12, Cibungbulang, Bogor, Jawa Barat</p>
                      <p className="text-[9px] text-gray-500 font-mono">Telp: (0251) 8645472 | Email: tu@cendekiabaznas.sch.id</p>
                    </div>
                    <div className="h-10 w-10 bg-slate-100 rounded flex items-center justify-center font-bold font-mono text-slate-700 text-xs">
                      SCB
                    </div>
                  </div>

                  {/* Letter content simulation */}
                  <div className="space-y-4 text-xs text-gray-800 leading-relaxed font-sans">
                    <div className="text-right font-mono text-[10px] text-gray-500">
                      Bogor, {viewingArchive.tanggal}
                    </div>
                    <div className="font-mono text-[10px]">
                      Nomor : 188/SCB-TU/{viewingArchive.id}/2026<br />
                      Hal : Dokumen Resmi {viewingArchive.kategori}<br />
                      Sifat : PENTING & SEGERA
                    </div>

                    <p className="font-bold mt-4">KETERANGAN DOKUMEN ARSIP:</p>
                    <p className="indent-8 font-serif italic text-gray-700">
                      "Dengan ini disahkan bahwa arsip digital berjudul <strong>{viewingArchive.nama}</strong> yang berkategori <strong>{viewingArchive.kategori}</strong> telah disimpan dengan aman dan tervalidasi ke dalam pangkalan data digital terintegrasi SMART CENDEKIA."
                    </p>

                    <div className="p-3 bg-slate-50 border border-gray-200 rounded text-[11px] font-mono">
                      <strong>Metadata Log:</strong><br />
                      - ID Berkas: {viewingArchive.id}<br />
                      - Operator TU: {viewingArchive.pengunggah}<br />
                      - Tags Pencarian: {viewingArchive.tags.join(", ") || "-"}<br />
                      - Keterangan Khusus: {viewingArchive.keterangan || "Tidak ada catatan khusus."}
                    </div>
                  </div>
                </div>

                {/* Footer Signature */}
                <div className="flex justify-end mt-12 text-xs">
                  <div className="text-center">
                    <p>Kepala Urusan Tata Usaha,</p>
                    <div className="h-12 w-24 mx-auto my-1 border border-dashed border-emerald-300 bg-emerald-50/50 flex items-center justify-center rounded text-[10px] text-emerald-800 font-mono font-bold">
                      TERTANDA DIGITAL
                    </div>
                    <p className="font-bold underline">Abdul Rozak, S.Hum.</p>
                    <p className="text-[10px] text-gray-400 font-mono">NIP. 19850412 201101 1 002</p>
                  </div>
                </div>

                {/* Simulated Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 rotate-12">
                  <span className="text-5xl font-mono font-bold uppercase select-none">SMART CENDEKIA SCB</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => triggerExport("PDF", viewingArchive.nama)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-opacity-90 rounded"
              >
                Cetak / Download PDF Resmi
              </button>
              <button
                onClick={() => setViewingArchive(null)}
                className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded border border-gray-200"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
