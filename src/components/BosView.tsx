import React, { useState } from "react";
import { Wallet, ShieldAlert, Plus, Search, Upload, FileText, BarChart2, TrendingUp } from "lucide-react";
import { BosDocument, Role } from "../types";

interface BosViewProps {
  bosDocuments: BosDocument[];
  userRole: Role;
  onUpdateBos: (list: BosDocument[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function BosView({
  bosDocuments,
  userRole,
  onUpdateBos,
  onAddAuditLog,
}: BosViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("Semua");

  // Form states
  const [formTipe, setFormTipe] = useState<"RKAS" | "LPJ BOS" | "Kwitansi" | "Bukti Transaksi" | "Nota Belanja">("Nota Belanja");
  const [formNama, setFormNama] = useState("");
  const [formTanggal, setFormTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [formAnggaran, setFormAnggaran] = useState(0);
  const [formRealisasi, setFormRealisasi] = useState(0);
  const [formKeterangan, setFormKeterangan] = useState("");

  const canModify = userRole !== Role.VIEWER;

  const handleAddDocument = (e: React.FormEvent) => {
    e.preventDefault();

    const newDoc: BosDocument = {
      id: `BOS${Date.now().toString().slice(-4)}`,
      tipe: formTipe as any,
      namaDokumen: formNama,
      nama: formNama,
      tanggal: formTanggal,
      anggaran: Number(formAnggaran),
      realisasi: Number(formRealisasi),
      keterangan: formKeterangan,
      pengunggah: "Abdul Rozak, S.Hum.",
      fileUrl: "simulated_bos_scanned_receipt.pdf",
    };

    onUpdateBos([...bosDocuments, newDoc]);
    onAddAuditLog(
      "Tambah Data",
      "Dokumen BOS",
      `Mengunggah berkas BOS baru: ${formNama} (Jenis: ${formTipe})`
    );
    setShowAddModal(false);

    // Clear form
    setFormNama("");
    setFormAnggaran(0);
    setFormRealisasi(0);
    setFormKeterangan("");
  };

  // Calculations
  const rkasTotalPlan = bosDocuments
    .filter((d) => d.tipe === "RKAS")
    .reduce((acc, curr) => acc + curr.anggaran, 0) || 125000000;

  const totalSpent = bosDocuments
    .filter((d) => d.tipe !== "RKAS")
    .reduce((acc, curr) => acc + (curr.realisasi || curr.anggaran), 0) || 76800000;

  const remainingBudget = rkasTotalPlan - totalSpent;

  const filtered = bosDocuments.filter((d) => {
    const docName = d.nama || d.namaDokumen || "";
    const docDesc = d.keterangan || "";
    const matchSearch =
      docName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      docDesc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = filterType === "Semua" || d.tipe === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
            BOS (Bantuan Operasional Sekolah) & Rencana Anggaran (RKAS)
          </h2>
          <p className="text-xs text-gray-500">
            Administrasi, verifikasi pembukuan, realisasi dana BOS, dan pengunggahan kwitansi dhuafa Sekolah Cendekia BAZNAS.
          </p>
        </div>

        {canModify && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-90 text-white rounded-lg shadow-sm font-semibold text-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Unggah Berkas Baru
          </button>
        )}
      </div>

      {/* BOS Dashboard Mini Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-[#0B3D91]/10 rounded-lg text-[#0B3D91]">
            <BarChart2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Total Rencana RKAS (TA 2026)
            </span>
            <p className="text-lg font-bold text-gray-900">Rp {rkasTotalPlan.toLocaleString()}</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">Disahkan oleh Komite Sekolah</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 rounded-lg text-rose-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Realisasi Pengeluaran Terlapor
            </span>
            <p className="text-lg font-bold text-gray-900">Rp {totalSpent.toLocaleString()}</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">
              Tingkat Realisasi: {((totalSpent / rkasTotalPlan) * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Sisa Kas Alokasi BOS
            </span>
            <p className="text-lg font-bold text-gray-900">Rp {remainingBudget.toLocaleString()}</p>
            <span className="text-[10px] text-emerald-500 block mt-0.5 font-medium">Dana Aman Terkendali</span>
          </div>
        </div>
      </div>

      {/* Documents split */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Filters */}
        <div className="p-4 border-b border-gray-50 bg-slate-50/40 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Cari nota, rkas, kwitansi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B3D91] bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Tipe Berkas:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg p-1.5 focus:ring-1 focus:ring-[#0B3D91]"
            >
              <option value="Semua">Semua Tipe</option>
              <option value="RKAS">RKAS (Rencana)</option>
              <option value="LPJ BOS">LPJ BOS</option>
              <option value="Kwitansi">Kwitansi Pengeluaran</option>
              <option value="Bukti Transaksi">Bukti Transaksi Perbankan</option>
              <option value="Nota Belanja">Nota Belanja ATK/Lainnya</option>
            </select>
          </div>
        </div>

        {/* Table layout */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100 text-gray-600 font-mono font-semibold uppercase">
                <th className="p-4">Jenis Dokumen</th>
                <th className="p-4">Deskripsi / Detail Transaksi</th>
                <th className="p-4">Tanggal Pengesahan</th>
                <th className="p-4">Rencana RKAS</th>
                <th className="p-4">Realisasi Pengeluaran</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Tidak ada arsip dokumen BOS ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <span className="bg-[#0B3D91]/10 text-[#0B3D91] font-bold px-2.5 py-0.5 rounded text-[10px]">
                        {d.tipe}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-gray-900">{d.nama || d.namaDokumen}</div>
                      <p className="text-[10px] text-gray-400 mt-0.5 max-w-sm leading-relaxed">{d.keterangan || "-"}</p>
                    </td>
                    <td className="p-4 font-mono text-gray-500">{d.tanggal}</td>
                    <td className="p-4 font-bold text-slate-700">
                      {d.anggaran > 0 ? `Rp ${d.anggaran.toLocaleString()}` : "-"}
                    </td>
                    <td className="p-4 font-bold text-[#0B3D91]">
                      {d.realisasi > 0 ? `Rp ${d.realisasi.toLocaleString()}` : "-"}
                    </td>
                    <td className="p-4 text-right font-mono text-blue-600 hover:underline cursor-pointer">
                      <span>Preview</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD BOS REC MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Unggah Dokumen Keuangan BOS</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleAddDocument} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Jenis Dokumen BOS</label>
                <select
                  value={formTipe}
                  onChange={(e) => setFormTipe(e.target.value as any)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                >
                  <option value="Nota Belanja">Nota Belanja</option>
                  <option value="Kwitansi">Kwitansi Toko / Penyedia</option>
                  <option value="Bukti Transaksi">Bukti Transaksi Perbankan</option>
                  <option value="RKAS">RKAS (Rencana Baru)</option>
                  <option value="LPJ BOS">LPJ BOS Bulanan/Tahunan</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama / Deskripsi Berkas</label>
                <input
                  type="text"
                  placeholder="e.g. Pembelian Laptop Operasional TU"
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tanggal Transaksi</label>
                  <input
                    type="date"
                    value={formTanggal}
                    onChange={(e) => setFormTanggal(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Alokasi Anggaran (Jika RKAS)</label>
                  <input
                    type="number"
                    value={formAnggaran}
                    onChange={(e) => setFormAnggaran(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Realisasi Pengeluaran Fisik (Rupiah)</label>
                <input
                  type="number"
                  value={formRealisasi}
                  onChange={(e) => setFormRealisasi(Number(e.target.value))}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Keterangan Abstraksi</label>
                <textarea
                  rows={2}
                  value={formKeterangan}
                  onChange={(e) => setFormKeterangan(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                ></textarea>
              </div>

              {/* Upload simulation */}
              <div className="p-4 border border-dashed border-gray-200 rounded-lg flex items-center justify-center bg-slate-50 text-[11px] text-gray-500 gap-1.5 cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>Unggah Bukti Scanned (Nota/Kwitansi/PDF)</span>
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
                  Unggah Berkas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
