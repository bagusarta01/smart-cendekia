import React, { useState } from "react";
import { Award, ShieldCheck, HelpCircle, DollarSign, Plus, Search, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { PipRecipient, Role } from "../types";

interface PipViewProps {
  pipRecipients: PipRecipient[];
  userRole: Role;
  onUpdatePip: (list: PipRecipient[]) => void;
  onAddAuditLog: (aktivitas: string, modul: string, keterangan: string) => void;
}

export default function PipView({
  pipRecipients,
  userRole,
  onUpdatePip,
  onAddAuditLog,
}: PipViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // Form states
  const [formName, setFormName] = useState("");
  const [formNisn, setFormNisn] = useState("");
  const [formClass, setFormClass] = useState("VII-A");
  const [formYear, setFormYear] = useState("2026");
  const [formStatus, setFormStatus] = useState<"Belum Cair" | "Proses" | "Sudah Cair" | "Diusulkan">("Diusulkan");
  const [formNominal, setFormNominal] = useState(750000);

  const canModify = userRole !== Role.VIEWER;

  const handleAddRecipient = (e: React.FormEvent) => {
    e.preventDefault();

    const newRecipient: PipRecipient = {
      id: `PIP${Date.now().toString().slice(-4)}`,
      namaSiswa: formName,
      nisn: formNisn,
      kelas: formClass,
      tahun: formYear,
      statusPip: formStatus,
      nominal: Number(formNominal),
    };

    onUpdatePip([...pipRecipients, newRecipient]);
    onAddAuditLog(
      "Tambah Data",
      "Program PIP",
      `Mengusulkan penerima PIP dhuafa baru: ${formName} (NISN: ${formNisn})`
    );
    setShowAddModal(false);

    // Clear form
    setFormName("");
    setFormNisn("");
  };

  const handleToggleDisbursement = (id: string) => {
    if (!canModify) return;
    const idx = pipRecipients.findIndex((p) => p.id === id);
    if (idx === -1) return;

    const updated = [...pipRecipients];
    const prevStatus = updated[idx].statusPip;
    let nextStatus: "Belum Cair" | "Proses" | "Sudah Cair" | "Diusulkan" = "Sudah Cair";

    if (prevStatus === "Diusulkan") nextStatus = "Proses";
    else if (prevStatus === "Proses") nextStatus = "Sudah Cair";
    else if (prevStatus === "Sudah Cair") nextStatus = "Belum Cair";
    else nextStatus = "Diusulkan";

    updated[idx] = {
      ...updated[idx],
      statusPip: nextStatus,
    };

    onUpdatePip(updated);
    onAddAuditLog(
      "Edit Data",
      "Program PIP",
      `Mengubah status pencairan PIP ${updated[idx].namaSiswa} dari "${prevStatus}" menjadi "${nextStatus}"`
    );
  };

  // Calculations
  const totalCair = pipRecipients
    .filter((p) => p.statusPip === "Sudah Cair")
    .reduce((acc, curr) => acc + curr.nominal, 0);

  const totalProses = pipRecipients
    .filter((p) => p.statusPip === "Proses" || p.statusPip === "Diusulkan")
    .reduce((acc, curr) => acc + curr.nominal, 0);

  const filtered = pipRecipients.filter((p) => {
    const matchSearch =
      p.namaSiswa.toLowerCase().includes(searchQuery.toLowerCase()) || p.nisn.includes(searchQuery);
    const matchStat = filterStatus === "Semua" || p.statusPip === filterStatus;
    return matchSearch && matchStat;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight font-sans">
            PIP (Program Indonesia Pintar) BAZNAS Cendekia
          </h2>
          <p className="text-xs text-gray-500">
            Pemantauan alokasi, status pengusulan, pencairan bantuan dana pendidikan, dan verifikasi dokumen siswa yatim dhuafa.
          </p>
        </div>

        {canModify && (
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-[#0B3D91] hover:bg-opacity-90 text-white rounded-lg shadow-sm font-semibold text-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="h-4 w-4" />
            Usulkan Penerima Baru
          </button>
        )}
      </div>

      {/* PIP Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Dana Berhasil Dicairkan
            </span>
            <p className="text-lg font-bold text-gray-900">Rp {totalCair.toLocaleString()}</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">
              {pipRecipients.filter((p) => p.statusPip === "Sudah Cair").length} Siswa lunas cair
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Dalam Proses Pencairan
            </span>
            <p className="text-lg font-bold text-gray-900">Rp {totalProses.toLocaleString()}</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">
              {pipRecipients.filter((p) => p.statusPip === "Proses" || p.statusPip === "Diusulkan").length} Siswa antrean
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-lg text-[#0B3D91]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-400 block">
              Rasio Usulan Sukses
            </span>
            <p className="text-lg font-bold text-gray-900">100% DISETUJUI</p>
            <span className="text-[10px] text-gray-400 block mt-0.5">Seluruh usulan dhuafa sinkron DTKS</span>
          </div>
        </div>
      </div>

      {/* Recipients Database split */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Table Filters */}
        <div className="p-4 border-b border-gray-50 bg-slate-50/40 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Cari siswa atau NISN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B3D91] bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Status PIP:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg p-1.5 focus:ring-1 focus:ring-[#0B3D91]"
            >
              <option value="Semua">Semua Status</option>
              <option value="Sudah Cair">Sudah Cair</option>
              <option value="Proses">Dalam Proses</option>
              <option value="Diusulkan">Baru Diusulkan</option>
              <option value="Belum Cair">Belum Cair</option>
            </select>
          </div>
        </div>

        {/* Recipients Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-gray-100 text-gray-600 font-mono font-semibold uppercase">
                <th className="p-4">Nama Siswa</th>
                <th className="p-4">NISN</th>
                <th className="p-4">Kelas</th>
                <th className="p-4 font-mono">Tahun Ajaran</th>
                <th className="p-4">Nominal Alokasi</th>
                <th className="p-4 text-center">Status Pencairan</th>
                {canModify && <th className="p-4 text-right">Verifikasi & Ubah</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    Tidak ada siswa penerima PIP dhuafa ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-bold text-gray-900">{p.namaSiswa}</td>
                    <td className="p-4 font-mono text-gray-600">{p.nisn}</td>
                    <td className="p-4">
                      <span className="bg-blue-50 text-blue-800 font-semibold px-2 py-0.5 rounded text-[10px]">
                        {p.kelas}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-gray-500">{p.tahun}</td>
                    <td className="p-4 font-bold text-[#0B3D91]">Rp {p.nominal.toLocaleString()}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        p.statusPip === "Sudah Cair"
                          ? "bg-emerald-100 text-emerald-800"
                          : p.statusPip === "Proses"
                          ? "bg-amber-100 text-amber-800"
                          : p.statusPip === "Diusulkan"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-red-100 text-red-800"
                      }`}>
                        {p.statusPip}
                      </span>
                    </td>
                    {canModify && (
                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleToggleDisbursement(p.id)}
                          className="px-2.5 py-1 bg-[#0B3D91]/10 text-[#0B3D91] hover:bg-[#0B3D91]/25 text-[10px] rounded font-semibold transition-all"
                          title="Klik untuk mengubah tahap pencairan secara siklus"
                        >
                          Ubah Tahap
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD RECIPIENT DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Usulkan Penerima PIP Baru</h3>
              <button onClick={() => setShowAddModal(false)} className="text-white">✕</button>
            </div>
            <form onSubmit={handleAddRecipient} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Nama Siswa dhuafa</label>
                <input
                  type="text"
                  placeholder="e.g. Ahmad Fauzi"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">NISN Siswa (10 Digit)</label>
                <input
                  type="text"
                  maxLength={10}
                  placeholder="e.g. 0081234..."
                  value={formNisn}
                  onChange={(e) => setFormNisn(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Kelas</label>
                  <select
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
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
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Tahun Ajaran</label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Status Awal</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                  >
                    <option value="Diusulkan">Diusulkan</option>
                    <option value="Proses">Dalam Proses</option>
                    <option value="Belum Cair">Belum Cair</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Nominal Bantuan (Rp)</label>
                  <input
                    type="number"
                    value={formNominal}
                    onChange={(e) => setFormNominal(Number(e.target.value))}
                    className="w-full text-xs border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91]"
                    required
                  />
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
                  Daftarkan Usulan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
