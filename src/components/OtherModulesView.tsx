import React, { useState } from "react";
import {
  ExternalLink,
  Plus,
  FolderOpen,
  Calendar,
  Compass,
  FileText,
  FolderLock,
  Search,
  Database,
  RefreshCw,
  Clock,
  Printer,
  ChevronRight,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import { ShortcutLink, CalendarEvent, WorkProgram, AuditLog, Role } from "../types";

interface OtherModulesViewProps {
  activeMenu: string;
  shortcutLinks: ShortcutLink[];
  academicEvents: CalendarEvent[];
  workPrograms: WorkProgram[];
  auditLogs: AuditLog[];
  userRole: Role;
  onUpdateShortcuts: (list: ShortcutLink[]) => void;
  onUpdateEvents: (list: CalendarEvent[]) => void;
  onUpdatePrograms: (list: WorkProgram[]) => void;
  onResetDatabase: () => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function OtherModulesView({
  activeMenu,
  shortcutLinks,
  academicEvents,
  workPrograms,
  auditLogs,
  userRole,
  onUpdateShortcuts,
  onUpdateEvents,
  onUpdatePrograms,
  onResetDatabase,
  onAddAuditLog,
}: OtherModulesViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");

  // Modal Triggers
  const [showAddShortcut, setShowAddShortcut] = useState(false);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [isBackupRunning, setIsBackupRunning] = useState(false);
  const [backupSuccessMsg, setBackupSuccessMsg] = useState("");

  // Shortcut Form
  const [shortcutName, setShortcutName] = useState("");
  const [shortcutUrl, setShortcutUrl] = useState("");
  const [shortcutCat, setShortcutCat] = useState("Kemenag");
  const [shortcutDesc, setShortcutDesc] = useState("");

  // Academic Event Form
  const [eventName, setEventName] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [eventCat, setEventCat] = useState("Akademik");

  const canModify = userRole !== Role.VIEWER;

  // --- SHORTCUT HANDLERS ---
  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    const newLink: ShortcutLink = {
      id: `LNK${Date.now().toString().slice(-4)}`,
      namaLink: shortcutName,
      nama: shortcutName,
      url: shortcutUrl,
      kategori: shortcutCat as any,
      keterangan: shortcutDesc,
      deskripsi: shortcutDesc,
    };
    onUpdateShortcuts([...shortcutLinks, newLink]);
    onAddAuditLog("Tambah Data", "Pusat Link Pintar", `Menambahkan tautan: ${shortcutName}`);
    setShowAddShortcut(false);
    setShortcutName("");
    setShortcutUrl("");
    setShortcutDesc("");
  };

  // --- EVENT HANDLERS ---
  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const newEv: CalendarEvent = {
      id: `EVN${Date.now().toString().slice(-4)}`,
      judul: eventName,
      namaKegiatan: eventName,
      tanggal: eventStart,
      tanggalMulai: eventStart,
      tanggalSelesai: eventEnd,
      jenis: "Kegiatan Sekolah",
      kategori: eventCat,
    };
    onUpdateEvents([...academicEvents, newEv]);
    onAddAuditLog("Tambah Data", "Kalender Akademik", `Menambahkan agenda baru: ${eventName}`);
    setShowAddEvent(false);
    setEventName("");
    setEventStart("");
    setEventEnd("");
  };

  // --- BACKUP SIMULATOR ---
  const handleSimulateBackup = () => {
    setIsBackupRunning(true);
    setBackupSuccessMsg("");
    onAddAuditLog("Sistem", "Backup & Restore", "Memulai proses backup pangkalan data digital SCB.");
    
    setTimeout(() => {
      setIsBackupRunning(false);
      const filename = `SMART_CENDEKIA_DB_BACKUP_2026-06-25_${Math.floor(Math.random() * 9000 + 1000)}.json`;
      setBackupSuccessMsg(`Backup sukses dibuat: ${filename}`);
      onAddAuditLog("Sistem", "Backup & Restore", `Arsip database berhasil dipersalin dengan nama ${filename}`);
    }, 2000);
  };

  // Filter lists based on Search
  const filteredShortcuts = shortcutLinks.filter((s) => {
    const matchS = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.deskripsi.toLowerCase().includes(searchQuery.toLowerCase());
    const matchC = filterCategory === "Semua" || s.kategori === filterCategory;
    return matchS && matchC;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* =========================================================================
          VIEW 1: PUSAT LINK PINTAR (Menu 7)
          ========================================================================= */}
      {activeMenu === "pusat_link" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">Pusat Link Pintar (Portal Akses Cepat)</h2>
              <p className="text-xs text-gray-500">Shortcut integrasi ke EMIS Kemenag, SI REKAN BAZNAS, SIMPATIKA, dan ARD Pendidikan.</p>
            </div>
            {canModify && (
              <button
                onClick={() => setShowAddShortcut(true)}
                className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-95 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Plus className="h-4 w-4" /> Tambah Shortcut Baru
              </button>
            )}
          </div>

          {/* Grid Layout of Shortcuts */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {filteredShortcuts.map((link) => (
              <div
                key={link.id}
                className="bg-white rounded-xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="bg-blue-50 text-blue-800 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">
                      {link.kategori}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{link.nama}</h3>
                  <p className="text-[11px] text-gray-400 leading-snug font-sans">{link.deskripsi}</p>
                </div>
                <div className="pt-4 mt-4 border-t border-gray-50">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#0B3D91] hover:underline flex items-center gap-1"
                  >
                    Buka Portal Aplikasi ✕
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: KALENDER AKADEMIK & AGENDA (Menu 11)
          ========================================================================= */}
      {activeMenu === "kalender" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">Kalender Akademik & Agenda Digital</h2>
              <p className="text-xs text-gray-500">Penetapan tanggal merah, milad sekolah, ujian semester, rapat komite, dan tahfidz camp santri.</p>
            </div>
            {canModify && (
              <button
                onClick={() => setShowAddEvent(true)}
                className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-95 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Plus className="h-4 w-4" /> Agenda Baru
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Timeline List */}
            <div className="md:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                Daftar Agenda Kegiatan Mendatang (Semester Ganjil 2026/2027)
              </h3>
              <div className="relative border-l border-slate-200 pl-6 ml-3 space-y-6">
                {academicEvents.map((ev) => (
                  <div key={ev.id} className="relative">
                    <span className="absolute -left-[30px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#0B3D91]"></span>
                    <div>
                      <span className="bg-[#0B3D91]/10 text-[#0B3D91] font-bold px-2 py-0.5 rounded text-[9px] uppercase">
                        {ev.kategori}
                      </span>
                      <h4 className="font-bold text-sm text-gray-900 mt-1">{ev.namaKegiatan}</h4>
                      <p className="text-[11px] text-gray-400 mt-0.5 font-mono">
                        {ev.tanggalMulai} {ev.tanggalSelesai ? `s/d ${ev.tanggalSelesai}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* School details sidebar */}
            <div className="bg-[#0B3D91]/5 border border-[#0B3D91]/10 rounded-xl p-5 text-xs text-gray-700 leading-relaxed space-y-3">
              <h4 className="font-bold text-[#0B3D91] flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" /> Kalender Resmi BAZNAS
              </h4>
              <p>Agenda kesiswaan dan asrama diatur berpusat pada kalender pendidikan dinas setempat dipadukan dengan agenda kemandirian pondok pesantren tahfidz.</p>
              <div className="pt-2">
                <span className="font-bold text-[10px] uppercase font-mono text-slate-400">Total Terjadwal:</span>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{academicEvents.length} Kegiatan</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: MONITORING PROGRAM KERJA
          ========================================================================= */}
      {activeMenu === "program" && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Monitoring & Progress Program Kerja Sekolah</h2>
            <p className="text-xs text-gray-500">Kawal penyerapan realisasi fisik, anggaran rencana, serta persentase capaian kegiatan asrama.</p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {workPrograms.map((p) => {
              const pct = Math.round((p.realisasiDana / p.anggaranRencana) * 100) || 0;
              return (
                <div key={p.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 items-center justify-between">
                  <div className="flex-1 space-y-1">
                    <span className="bg-[#0B3D91]/10 text-[#0B3D91] font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono">
                      UNIT: {p.picUnit}
                    </span>
                    <h3 className="font-bold text-gray-900 text-sm">{p.namaProgram}</h3>
                    <p className="text-xs text-gray-400 leading-snug">{p.keterangan}</p>
                  </div>

                  {/* Budget comparison */}
                  <div className="w-56 text-xs shrink-0">
                    <p className="text-gray-500">Rencana: <strong className="text-gray-900">Rp {p.anggaranRencana.toLocaleString()}</strong></p>
                    <p className="text-gray-500 mt-0.5">Realisasi: <strong className="text-[#0B3D91]">Rp {p.realisasiDana.toLocaleString()}</strong></p>
                  </div>

                  {/* Progress bar Capaian */}
                  <div className="w-48 text-xs shrink-0">
                    <div className="flex justify-between items-center mb-1 text-[11px] font-mono">
                      <span className="text-gray-500">Serapan Kas</span>
                      <span className="font-bold text-gray-900">{pct}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-500"
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Status Indicator badge */}
                  <div className="shrink-0 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                      p.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-800"
                        : p.status === "Sedang Berjalan"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-red-100 text-red-800"
                    }`}>
                      {p.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 4: LAPORAN REKAPITULASI (Menu 8)
          ========================================================================= */}
      {activeMenu === "laporan" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 tracking-tight">Sistem Pelaporan & Rekapitulasi Tata Usaha</h2>
              <p className="text-xs text-gray-500">Cetak rekapitulasi data pendaftaran dhuafa, anggaran realisasi dana BOS, dan program kesiswaan.</p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-95 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Printer className="h-4 w-4" /> Cetak / Print Lembar Rekapitulasi
            </button>
          </div>

          {/* Visual Report Template Grid */}
          <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm max-w-4xl mx-auto space-y-6">
            {/* Report Letterhead header */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
              <div>
                <h3 className="font-bold text-gray-900 text-base">REKAPITULASI KINERJA TATA USAHA DIGITAL</h3>
                <h4 className="font-semibold text-[#0B3D91] text-xs font-mono uppercase">SEKOLAH CENDEKIA BAZNAS BOGOR</h4>
                <p className="text-[10px] text-gray-400 mt-0.5">Masa Laporan Akademik: TA 2026/2027 Semester Ganjil</p>
              </div>
              <div className="h-10 w-10 bg-slate-100 rounded flex items-center justify-center font-bold text-xs text-slate-700">SCB</div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-lg">
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Jumlah Santri Aktif</span>
                <p className="text-lg font-bold text-gray-900">210 Siswa</p>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Guru & Tendik Terdaftar</span>
                <p className="text-lg font-bold text-gray-900">5 Pegawai</p>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Sinking DAPODIK</span>
                <p className="text-lg font-bold text-emerald-600">100% Valid</p>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">Kas RKAS Alokasi</span>
                <p className="text-lg font-bold text-[#0B3D91]">Rp 125,000,000</p>
              </div>
            </div>

            {/* Simulated Data tables inside printable report */}
            <div className="space-y-4">
              <h4 className="font-bold text-xs uppercase font-mono text-slate-500 border-b border-gray-100 pb-1">
                Monitoring Agenda Rencana Kegiatan & Anggaran
              </h4>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/50 border-b border-slate-200 text-gray-600 font-mono font-bold">
                    <th className="p-3">Nama Kegiatan Program</th>
                    <th className="p-3">Unit Pelaksana</th>
                    <th className="p-3 text-right">Rencana Anggaran</th>
                    <th className="p-3 text-right">Terpakai Realisasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {workPrograms.map((p) => (
                    <tr key={p.id}>
                      <td className="p-3 font-semibold">{p.namaProgram}</td>
                      <td className="p-3">{p.picUnit}</td>
                      <td className="p-3 text-right">Rp {p.anggaranRencana.toLocaleString()}</td>
                      <td className="p-3 text-right">Rp {p.realisasiDana.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Official Stamps */}
            <div className="flex justify-end pt-8">
              <div className="text-center text-xs">
                <p>Mengesahkan,</p>
                <p>Kepala Urusan Tata Usaha SCB</p>
                <div className="h-16 w-28 border border-dashed border-emerald-300 rounded-lg bg-emerald-50/50 my-2 flex items-center justify-center text-[10px] font-bold text-emerald-800 font-mono">
                  TERTANDA VALID DIGITAL
                </div>
                <p className="font-bold underline">Abdul Rozak, S.Hum.</p>
                <p className="text-[10px] text-gray-400">NIP. 19850412 201101 1 002</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 5: KEAMANAN, AUDIT, & BACKUP (Menu 11)
          ========================================================================= */}
      {activeMenu === "backup" && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Pusat Keamanan, Backup & Audit Trail SMART CENDEKIA</h2>
            <p className="text-xs text-gray-500">Lihat seluruh aktivitas Operator TU secara kronologis, lakukan backup JSON pangkalan data, atau pulihkan kondisi default pangkalan data.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Live Audit list */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider border-b border-gray-100 pb-2">
                Log Audit Resmi (Kronologi Operasional Operator)
              </h3>
              <div className="space-y-2.5 max-h-[50vh] overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 border border-gray-200/50 rounded-lg text-xs flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="bg-[#0B3D91] text-white px-2 py-0.5 rounded font-mono font-bold text-[9px] uppercase">
                          {log.aktivitas}
                        </span>
                        <span className="text-[#0B3D91] font-bold text-[10px]">[{log.modul}]</span>
                      </div>
                      <p className="text-gray-700 font-medium font-sans mt-1">{log.keterangan}</p>
                    </div>
                    <div className="shrink-0 text-right text-[10px] text-gray-400 font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {log.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Backups trigger box */}
            <div className="space-y-4">
              <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-sm">
                <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">
                  Backup Pangkalan Data (JSON)
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">Lakukan pengarsipan terstruktur guna mengamankan pangkalan data SMART CENDEKIA ke format backup JSON kapanpun diperlukan.</p>
                
                {isBackupRunning ? (
                  <div className="py-4 text-center space-y-2">
                    <RefreshCw className="h-6 w-6 text-[#0B3D91] animate-spin mx-auto" />
                    <p className="text-[11px] text-slate-400 font-mono">Sedang menyusun salinan data...</p>
                  </div>
                ) : (
                  <button
                    onClick={handleSimulateBackup}
                    className="w-full py-2 bg-[#0B3D91] hover:bg-opacity-95 text-white font-bold text-xs rounded-lg shadow-sm"
                  >
                    Mulai Backup Sekarang
                  </button>
                )}

                {backupSuccessMsg && (
                  <div className="mt-3 p-2.5 bg-emerald-950 border border-emerald-800 text-emerald-400 text-[10px] rounded font-mono leading-tight">
                    ✓ {backupSuccessMsg}
                  </div>
                )}
              </div>

              {/* Reset to default database */}
              {userRole === Role.SUPER_ADMIN && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-xs text-red-800 space-y-3">
                  <h4 className="font-bold flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-red-600" /> Pusat Reset Pangkalan Data (Super Admin)
                  </h4>
                  <p>Menghapus seluruh perubahan data pengajuan baru, entri siswa, dan log audit untuk kembali ke setelan bawaan.</p>
                  <button
                    onClick={() => {
                      if (window.confirm("Apakah Anda yakin ingin me-reset pangkalan data kembali ke draf bawaan awal?")) {
                        onResetDatabase();
                      }
                    }}
                    className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded shadow-sm"
                  >
                    Reset Pangkalan Data Default
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD SHORTCUT MODAL */}
      {showAddShortcut && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Tambah Portal Shortcut Baru</h3>
              <button onClick={() => setShowAddShortcut(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleAddShortcut} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Aplikasi / Portal</label>
                <input
                  type="text"
                  placeholder="e.g. SI REKAN BAZNAS"
                  value={shortcutName}
                  onChange={(e) => setShortcutName(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Tautan Aplikasi (URL Resmi)</label>
                <input
                  type="url"
                  placeholder="e.g. https://sirekan.baznas.go.id"
                  value={shortcutUrl}
                  onChange={(e) => setShortcutUrl(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Kategori Portal</label>
                <select
                  value={shortcutCat}
                  onChange={(e) => setShortcutCat(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                >
                  <option value="Kemenag">Kemenag RI</option>
                  <option value="Kemdikbud">Kemdikbudristek</option>
                  <option value="BAZNAS">Internal BAZNAS</option>
                  <option value="Umum">Portal Umum Pendukung</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Abstraksi Deskripsi Portal</label>
                <textarea
                  rows={2}
                  placeholder="Jelaskan kegunaan portal penunjang kesiswaan..."
                  value={shortcutDesc}
                  onChange={(e) => setShortcutDesc(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddShortcut(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded"
                >
                  Simpan Portal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ACADEMIC EVENT MODAL */}
      {showAddEvent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Tambahkan Agenda Sekolah Baru</h3>
              <button onClick={() => setShowAddEvent(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleAddEvent} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Agenda Kegiatan</label>
                <input
                  type="text"
                  placeholder="e.g. Tahfidz Camp Santri Semester 1"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Mulai Tanggal</label>
                  <input
                    type="date"
                    value={eventStart}
                    onChange={(e) => setEventStart(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Selesai Tanggal</label>
                  <input
                    type="date"
                    value={eventEnd}
                    onChange={(e) => setEventEnd(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Kategori Agenda</label>
                <select
                  value={eventCat}
                  onChange={(e) => setEventCat(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                >
                  <option value="Akademik">Akademik & Sekolah</option>
                  <option value="Asrama">Kesiswaan & Boarding</option>
                  <option value="Ujian">Ujian / Evaluasi Pendidikan</option>
                  <option value="Libur Resmi">Tanggal Merah & Libur</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowAddEvent(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#072F73] rounded"
                >
                  Daftarkan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
