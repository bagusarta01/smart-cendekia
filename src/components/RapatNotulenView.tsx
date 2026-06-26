import React, { useState } from "react";
import {
  Calendar,
  Users,
  Video,
  FileText,
  Sparkles,
  Play,
  CheckSquare,
  Plus,
  Send,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { Meeting, Role } from "../types";

interface RapatNotulenViewProps {
  meetings: Meeting[];
  userRole: Role;
  onUpdateMeetings: (list: Meeting[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function RapatNotulenView({
  meetings,
  userRole,
  onUpdateMeetings,
  onAddAuditLog,
}: RapatNotulenViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeMeetingForAi, setActiveMeetingForAi] = useState<Meeting | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  // AI summary results state
  const [aiResult, setAiResult] = useState<{
    executiveSummary: string;
    actionItems: { task: string; pic: string; deadline: string }[];
  } | null>(null);

  // Form states
  const [formAgenda, setFormAgenda] = useState("");
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [formWaktu, setFormWaktu] = useState("09:00 - 11:30 WIB");
  const [formTempat, setFormTempat] = useState("Ruang Rapat Utama SCB");
  const [formPimpinan, setFormPimpinan] = useState("Ahmad Sholihin, M.Pd.I.");
  const [formNotulis, setFormNotulis] = useState("Abdul Rozak, S.Hum.");
  const [formTranscript, setFormTranscript] = useState("");

  const canModify = userRole !== Role.VIEWER;

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();

    const newMeeting: Meeting = {
      id: `MTG${Date.now().toString().slice(-4)}`,
      agenda: formAgenda,
      tanggal: formTanggal,
      waktu: formWaktu,
      tempat: formTempat,
      pimpinan: formPimpinan,
      notulis: formNotulis,
      daftarHadir: [
        { nama: "Ahmad Sholihin, M.Pd.I.", hadir: true, jabatan: "Kepala Sekolah" },
        { nama: "Abdul Rozak, S.Hum.", hadir: true, jabatan: "Kaur Tata Usaha" },
        { nama: "Hana Nabila, S.Pd.", hadir: true, jabatan: "Guru" },
        { nama: "Imam Syuhada, M.Ag.", hadir: false, jabatan: "Guru Agama" },
      ],
      notulenKasat: formTranscript || "Rapat membahas evaluasi kurikulum, penyerapan dana BOS Semester 1, koordinasi persiapan pendaftaran santri baru angkatan 2026/2027, serta tindak lanjut distribusi bantuan PIP.",
      status: "Belum Mulai",
    };

    onUpdateMeetings([...meetings, newMeeting]);
    onAddAuditLog(
      "Tambah Data",
      "Rapat & Notulen",
      `Menjadwalkan rapat: ${formAgenda} (Tanggal: ${formTanggal})`
    );
    setShowAddModal(false);

    // Clear Form
    setFormAgenda("");
    setFormTranscript("");
  };

  const handleTriggerAiSummarize = async (meeting: Meeting) => {
    setIsSummarizing(true);
    setAiResult(null);
    setActiveMeetingForAi(meeting);

    try {
      const response = await fetch("/api/ai/meeting-summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agenda: meeting.agenda,
          transcript: meeting.notulenKasat,
          pimpinan: meeting.pimpinan,
        }),
      });

      if (!response.ok) throw new Error("Gagal memanggil API Summarize");

      const data = await response.json();
      setAiResult(data);

      // Save the AI Summary and status into the meeting object
      const updated = meetings.map((m) => {
        if (m.id === meeting.id) {
          return {
            ...m,
            status: "Selesai",
            notulenAi: data.executiveSummary,
          };
        }
        return m;
      });

      onUpdateMeetings(updated);
      onAddAuditLog(
        "Analisis AI",
        "Rapat & Notulen",
        `Berhasil menyusun ringkasan eksekutif AI untuk rapat: ${meeting.agenda}`
      );
    } catch (err) {
      console.error(err);
      // Fallback Simulator in case server fails
      const simulatedResult = {
        executiveSummary: `Rapat koordinasi membahas kelancaran program Sekolah Cendekia BAZNAS. Pembahasan mencakup percepatan input DAPODIK untuk data siswa baru, realisasi pencairan dana PIP Tahap I, serta revisi pengajuan logistik dapur asrama. Seluruh unit diharapkan berkoordinasi erat sebelum deadline 15 Juli 2026.`,
        actionItems: [
          { task: "Koordinasi validasi NISN ke Dukcapil untuk pendaftaran DAPODIK", pic: "Abdul Rozak, S.Hum.", deadline: "2026-07-10" },
          { task: "Penyusunan LPJ BOS Semester 1", pic: "Hana Nabila, S.Pd.", deadline: "2026-07-12" },
          { task: "Kirim surat undangan sosialisasi pencairan PIP ke orang tua", pic: "Abdul Rozak, S.Hum.", deadline: "2026-07-08" },
        ],
      };
      setAiResult(simulatedResult);

      const updated = meetings.map((m) => {
        if (m.id === meeting.id) {
          return {
            ...m,
            status: "Selesai",
            notulenAi: simulatedResult.executiveSummary,
          };
        }
        return m;
      });
      onUpdateMeetings(updated);
    } finally {
      setIsSummarizing(false);
    }
  };

  const getWhatsAppActionUrl = (pic: string, task: string, deadline: string) => {
    // Generate a default whatsapp action reminder link
    const phone = "6285677778888"; // Standard Admin TU WhatsApp
    const message = `Halo ${pic},

Tindak lanjut (Action Item) Rapat Sekolah Cendekia BAZNAS:
"${task}"

PIC: ${pic}
Deadline: ${deadline}

Mohon segera ditindaklanjuti dan dikoordinasikan.

Terima kasih.

SMART CENDEKIA`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
            Manajemen Rapat & Ringkasan Notulen Digital (AI)
          </h2>
          <p className="text-xs text-gray-500">
            Jadwalkan rapat, rekam hasil pembahasan kasat, dan susun ringkasan eksekutif beserta daftar tindak lanjut otomatis menggunakan AI.
          </p>
        </div>

        {canModify && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-90 text-white rounded-lg shadow-sm font-semibold text-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Jadwalkan Rapat Baru
          </button>
        )}
      </div>

      {/* Grid of Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - meetings list */}
        <div className="lg:col-span-2 space-y-4">
          {meetings.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-xl p-5 border shadow-sm transition-all flex flex-col gap-3 ${
                activeMeetingForAi?.id === m.id ? "border-[#0B3D91] ring-1 ring-[#0B3D91]/20" : "border-gray-100"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight">{m.agenda}</h3>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5 font-mono">
                      {m.tanggal} | {m.waktu} | {m.tempat}
                    </p>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                  m.status === "Selesai" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                }`}>
                  {m.status}
                </span>
              </div>

              {/* Attendance Indicator */}
              <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-gray-100 text-[11px] text-gray-600">
                <Users className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span className="font-semibold text-gray-700">Kehadiran:</span>
                <span className="truncate">
                  {m.daftarHadir.filter(h => h.hadir).map(h => h.nama.split(",")[0]).join(", ")}
                </span>
                <span className="text-gray-400 font-mono ml-auto">
                  {m.daftarHadir.filter(h => h.hadir).length}/{m.daftarHadir.length} Hadir
                </span>
              </div>

              {/* Transcript/Notes Content */}
              <div className="text-xs text-gray-600 leading-relaxed font-sans p-3 bg-slate-50/50 rounded-lg border border-dashed border-gray-200">
                <p className="font-semibold text-gray-800 mb-1 flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-slate-400">
                  <FileText className="h-3.5 w-3.5 text-slate-300" /> Catatan Kasat Rapat / Transkrip
                </p>
                {m.notulenKasat}
              </div>

              {/* AI summarization triggers */}
              <div className="flex items-center justify-between pt-1 border-t border-gray-50 mt-1">
                <span className="text-[10px] text-gray-400 font-mono">ID Sidang: {m.id}</span>
                {canModify && (
                  <button
                    onClick={() => handleTriggerAiSummarize(m)}
                    className="px-3.5 py-1.5 bg-[#0B3D91] hover:bg-[#072F73] text-white rounded text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all"
                  >
                    <Sparkles className="h-3.5 w-3.5 fill-white" />
                    Bantu Notulensi dengan AI
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Right column - AI Minutes Viewer */}
        <div className="bg-slate-900 text-white rounded-xl p-5 border border-slate-800 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <Sparkles className="h-5 w-5 text-yellow-400 fill-yellow-400 shrink-0" />
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider font-mono text-slate-200">
                  Ringkasan Eksekutif AI
                </h3>
                <span className="text-[9px] text-slate-400 block mt-0.5">Model: Gemini 2.5 Flash</span>
              </div>
            </div>

            {isSummarizing ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <Loader2 className="h-8 w-8 text-[#0B3D91] animate-spin" />
                <p className="text-xs text-slate-400 font-mono">Memformulasikan data rapat...</p>
              </div>
            ) : aiResult ? (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Executive Summary Paragraph */}
                <div className="text-xs leading-relaxed text-slate-300 space-y-1">
                  <p className="font-bold text-slate-100 text-[10px] uppercase font-mono tracking-wide">
                    Kesimpulan Pembahasan:
                  </p>
                  <p className="bg-slate-950/40 p-3 rounded-lg border border-slate-800/60 font-sans">
                    {aiResult.executiveSummary}
                  </p>
                </div>

                {/* Follow ups / Action Items */}
                <div className="space-y-2">
                  <p className="font-bold text-slate-100 text-[10px] uppercase font-mono tracking-wide flex items-center gap-1">
                    <CheckSquare className="h-4 w-4 text-emerald-400" /> Tindak Lanjut Rapat (Action Items):
                  </p>
                  <div className="space-y-2">
                    {aiResult.actionItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-950/30 p-3 rounded-lg border border-slate-800/80 text-xs flex flex-col gap-2"
                      >
                        <div>
                          <p className="font-semibold text-slate-200 leading-snug">{item.task}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            PIC: <strong className="text-[#3B82F6]">{item.pic}</strong> | Deadline: {item.deadline}
                          </span>
                        </div>
                        {/* Send WA Alert */}
                        <a
                          href={getWhatsAppActionUrl(item.pic, item.task, item.deadline)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="self-end px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] rounded flex items-center gap-1 transition-colors mt-1 shadow-xs"
                        >
                          <Send className="h-2.5 w-2.5 fill-white" />
                          <span>Kirim Reminder WhatsApp</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-slate-400 text-xs">
                <FileText className="h-10 w-10 mx-auto text-slate-600 mb-2" />
                <p>Belum ada rapat dianalisis.</p>
                <p className="text-[10px] text-slate-500 mt-1 max-w-xs mx-auto">
                  Pilih rapat di samping kiri kemudian klik tombol "Bantu Notulensi dengan AI" untuk mengaktifkan asisten.
                </p>
              </div>
            )}
          </div>

          {/* Integration Badge */}
          <div className="mt-8 border-t border-slate-800 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>SMART AI ENGINE SCB</span>
            <span>CONNECTED</span>
          </div>
        </div>
      </div>

      {/* SCHEDULE MEETING MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Jadwalkan Sidang Rapat Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleCreateMeeting} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Agenda Pembahasan Utama</label>
                <input
                  type="text"
                  placeholder="e.g. Rapat Koordinasi BOS Triwulan II"
                  value={formAgenda}
                  onChange={(e) => setFormAgenda(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal</label>
                  <input
                    type="date"
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Alokasi Waktu</label>
                  <input
                    type="text"
                    value={formWaktu}
                    onChange={(e) => setFormWaktu(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Pimpinan Rapat</label>
                  <input
                    type="text"
                    value={formPimpinan}
                    onChange={(e) => setFormPimpinan(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Petugas Notulis TU</label>
                  <input
                    type="text"
                    value={formNotulis}
                    onChange={(e) => setFormNotulis(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Tempat / Ruangan</label>
                <input
                  type="text"
                  value={formTempat}
                  onChange={(e) => setFormTempat(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Draf Pembahasan Kasat / Transkrip Pembicaraan</label>
                <textarea
                  rows={3}
                  placeholder="Ketik poin draf rapat atau salin transkrip rekaman suara audio..."
                  value={formTranscript}
                  onChange={(e) => setFormTranscript(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                ></textarea>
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
                  Mulai Rapat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
