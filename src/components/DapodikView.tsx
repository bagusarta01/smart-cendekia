import React, { useState } from "react";
import {
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Plus,
  Search,
  Upload,
  Calendar,
} from "lucide-react";
import { DapodikSync, Role } from "../types";

interface DapodikViewProps {
  dapodikSyncs: DapodikSync[];
  userRole: Role;
  onUpdateSyncs: (list: DapodikSync[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function DapodikView({
  dapodikSyncs,
  userRole,
  onUpdateSyncs,
  onAddAuditLog,
}: DapodikViewProps) {
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncType, setSyncType] = useState("Sinkronisasi Rutin Tengah Semester");
  const [syncNote, setSyncNote] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canModify = userRole !== Role.VIEWER;

  const handleTriggerSync = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate real sync connection latency
    setTimeout(() => {
      const newLog: DapodikSync = {
        id: `DAP${Date.now().toString().slice(-4)}`,
        tanggal: new Date().toISOString().split("T")[0],
        status: "Berhasil",
        tipeSync: syncType,
        pengunggah: "Abdul Rozak, S.Hum.",
        catatan: syncNote || "Sinkronisasi berhasil diselesaikan oleh Operator Dapodik SCB.",
        filePendukung: "BA_Sync_Manual_Simulated.pdf",
      };

      onUpdateSyncs([newLog, ...dapodikSyncs]);
      onAddAuditLog(
        "Tambah Data",
        "DAPODIK",
        `Melakukan sinkronisasi Dapodik Kemdikbud: ${syncType}`
      );
      setIsLoading(false);
      setShowSyncModal(false);
      setSyncNote("");
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
            DAPODIK (Sistem Pendataan Pendidik & Peserta Didik)
          </h2>
          <p className="text-xs text-gray-500">
            Monitoring keselarasan data sekolah dengan portal Dapodik Kemdikbudristek, penjadwalan, dan sinkronisasi.
          </p>
        </div>

        {canModify && (
          <button
            onClick={() => setShowSyncModal(true)}
            className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-90 text-white rounded-lg shadow-sm font-semibold text-xs flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Mulai Sinkronisasi Baru
          </button>
        )}
      </div>

      {/* Mini Dashboard widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Status Terkini
            </span>
            <p className="text-lg font-bold text-gray-900">100% SINKRON & VALID</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">Sinkron Terakhir: 10 Juni 2026</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-lg text-[#0B3D91]">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Siswa Terdata Valid
            </span>
            <p className="text-lg font-bold text-gray-900">210 Siswa dhuafa</p>
            <span className="text-[10px] text-green-500 block mt-0.5">0 Invalid / 0 Warning</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Jadwal Sinkronisasi Terdekat
            </span>
            <p className="text-lg font-bold text-gray-900">15 Juli 2026</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">Persiapan Semester Ganjil</span>
          </div>
        </div>
      </div>

      {/* Main logs & Schedules Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sync logs Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="p-4 border-b border-gray-50 bg-slate-50/50 flex items-center justify-between">
            <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider font-mono">
              RIWAYAT SINKRONISASI & PERUBAHAN DATA
            </h3>
            <span className="text-[10px] text-gray-400 font-mono">Database Terdaftar</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/20 border-b border-gray-100 text-gray-500 font-mono">
                  <th className="p-4">ID / Tanggal</th>
                  <th className="p-4">Jenis Perubahan & Catatan</th>
                  <th className="p-4">Petugas TU</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Lampiran BA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {dapodikSyncs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-mono">
                      <span className="font-bold block text-gray-800">{log.id}</span>
                      <span className="text-[10px] text-gray-400">{log.tanggal}</span>
                    </td>
                    <td className="p-4 max-w-sm">
                      <p className="font-bold text-gray-900">{log.tipeSync}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{log.catatan}</p>
                    </td>
                    <td className="p-4 text-gray-600 font-medium">{log.pengunggah}</td>
                    <td className="p-4 text-center">
                      <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-[9px] font-semibold">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {log.filePendukung && (
                        <span className="text-blue-600 font-mono hover:underline text-[10px] cursor-pointer">
                          📄 BA_Sync.pdf
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sync schedule & instructions bar */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-xs text-gray-800 uppercase tracking-wider font-mono border-b border-gray-100 pb-2 mb-3">
              Jadwal Sinkronisasi Penting
            </h3>
            <ul className="space-y-3.5 text-xs">
              <li className="flex items-start gap-2">
                <span className="h-5 w-5 rounded bg-blue-50 text-[#0B3D91] flex items-center justify-center font-bold text-[10px] font-mono shrink-0">
                  1
                </span>
                <div>
                  <p className="font-bold text-gray-900">Sinkronisasi Awal Semester Ganjil</p>
                  <p className="text-[10px] text-gray-500">15 Juli 2026 - Pendaftaran Siswa Angkatan Baru</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-5 w-5 rounded bg-blue-50 text-[#0B3D91] flex items-center justify-center font-bold text-[10px] font-mono shrink-0">
                  2
                </span>
                <div>
                  <p className="font-bold text-gray-900">Batas Tarik Data BOS Semester 1</p>
                  <p className="text-[10px] text-gray-500">31 Agustus 2026 - Batas Validasi Rekening Sekolah</p>
                </div>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-5 w-5 rounded bg-blue-50 text-[#0B3D91] flex items-center justify-center font-bold text-[10px] font-mono shrink-0">
                  3
                </span>
                <div>
                  <p className="font-bold text-gray-900">Sinkronisasi Tengah Semester Ganjil</p>
                  <p className="text-[10px] text-gray-500">10 Oktober 2026 - Pembaruan NISN Mutasi Siswa</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="bg-[#0B3D91]/5 border border-[#0B3D91]/10 p-5 rounded-xl text-xs text-gray-700 leading-relaxed space-y-2">
            <h4 className="font-bold text-[#0B3D91]">PANDUAN OPERATOR SCB:</h4>
            <p>Pastikan seluruh Kartu Keluarga (KK) dan Akta lahir siswa baru telah terekam dan divalidasi silang dengan Dukcapil pusat sebelum menekan tombol sinkronisasi guna menghindari kendala kegagalan validasi NISN.</p>
          </div>
        </div>
      </div>

      {/* TRIGGER SYNC MODAL */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Integrasi & Sinkronisasi Dapodik</h3>
              <button onClick={() => setShowSyncModal(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleTriggerSync} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Tipe / Agenda Sinkronisasi</label>
                <select
                  value={syncType}
                  onChange={(e) => setSyncType(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                >
                  <option value="Sinkronisasi Kurikulum Baru & Pembagian Tugas Guru">Sinkronisasi Kurikulum Baru & Pembagian Tugas Guru</option>
                  <option value="Update Profil Sarpras dan Inventaris Asrama">Update Profil Sarpras dan Inventaris Asrama</option>
                  <option value="Sinkronisasi Data Mutasi Siswa Boarding">Sinkronisasi Data Mutasi Siswa Boarding</option>
                  <option value="Sinkronisasi Rutin Tengah Semester">Sinkronisasi Rutin Tengah Semester</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Catatan Tambahan Perubahan</label>
                <textarea
                  rows={3}
                  placeholder="Deskripsikan penyesuaian data yang diunggah..."
                  value={syncNote}
                  onChange={(e) => setSyncNote(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                ></textarea>
              </div>

              {/* Upload simulated BA */}
              <div className="p-4 border border-dashed border-gray-200 rounded-lg flex items-center justify-center bg-slate-50 text-[11px] text-gray-500 gap-1.5 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>Unggah Berita Acara (BA) Terpindai</span>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowSyncModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-100 rounded"
                  disabled={isLoading}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0B3D91] hover:bg-opacity-90 rounded flex items-center gap-1"
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-3 w-3 ${isLoading ? "animate-spin" : ""}`} />
                  {isLoading ? "Menghubungi Kemdikbud..." : "Kirim Data Sinkron"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
