export enum Role {
  SUPER_ADMIN = "Super Admin",
  ADMIN_TU = "Admin TU",
  KEUANGAN = "Keuangan",
  MANAJEMEN = "Manajemen",
  VIEWER = "Viewer",
}

export interface Student {
  nisn: string;
  namaLengkap: string;
  jenisKelamin: "Laki-laki" | "Perempuan";
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  noHpOrangTua: string;
  namaAyah: string;
  namaIbu: string;
  kelas: string;
  statusSiswa: "Aktif" | "Lulus" | "Pindah" | "Keluar";
  lampiran: {
    aktaKelahiran?: string; // name of file
    kartuKeluarga?: string;
    raport?: string;
    dokumenPendukung?: string;
  };
}

export interface Staff {
  id: string;
  namaLengkap: string;
  nuptk: string;
  nik: string;
  jabatan: string;
  unitKerja: string;
  pendidikanTerakhir: string;
  statusKepegawaian: "PNS" | "GTY" | "PTY" | "Honorer" | "Kontrak";
  nomorHp: string;
  email: string;
  lampiran: {
    sk?: string;
    ijazah?: string;
    sertifikat?: string;
    dokumenKepegawaian?: string;
  };
  riwayatPerubahan?: string[]; // Log changes
}

export interface Archive {
  id: string;
  kategori:
    | "Surat Masuk"
    | "Surat Keluar"
    | "SK"
    | "SOP"
    | "Kontrak"
    | "Dokumen BOS"
    | "Dokumen PIP"
    | "Dokumen DAPODIK"
    | "Dokumen Akreditasi"
    | "Dokumen Yayasan";
  nama: string;
  tanggal: string;
  pengunggah: string;
  tags: string[];
  fileType: "pdf" | "docx" | "xlsx" | "jpg" | "png";
  fileUrl?: string;
  keterangan?: string;
}

export enum SubmissionStatus {
  DRAFT = "Draft",
  DI_ADMIN_TU = "Di Admin TU",
  DI_BAGIAN_KEUANGAN = "Di Bagian Keuangan",
  PERSETUJUAN_MANAJEMEN = "Persetujuan Manajemen",
  DISETUJUI = "Disetujui",
  SELESAI = "Selesai",
}

export enum SubmissionType {
  BARANG_JASA = "Pengajuan Barang dan Jasa",
  KLAIM_KESEHATAN = "Klaim Kesehatan",
  KEGIATAN_ACARA = "Kegiatan Acara",
  PEMINJAMAN_BARANG = "Peminjaman Barang",
  PEMINJAMAN_AKOMODASI = "Peminjaman Akomodasi",
  LPJ = "LPJ",
}

export interface Submission {
  id: string;
  picName: string;
  picUnit: string;
  picWhatsapp: string;
  keperluan: SubmissionType;
  namaKegiatan: string;
  deskripsi: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  pengajuanDana: number;
  danaYangDigunakan: number;
  status: SubmissionStatus;
  lampiran: {
    proposal?: string;
    rab?: string;
    lpj?: string;
    buktiPembayaran?: string;
  };
  deadline?: string; // Automatically calculated
  statusDeadline?: "Green" | "Yellow" | "Red"; // Automatically calculated based on remaining time
}

export interface DapodikSync {
  id: string;
  tanggal: string;
  status: "Berhasil" | "Gagal" | "Proses";
  tipeSync: string;
  pengunggah: string;
  catatan: string;
  filePendukung?: string;
}

export interface PipRecipient {
  id: string;
  namaSiswa: string;
  nisn: string;
  kelas: string;
  tahun: string;
  statusPip: "Belum Cair" | "Proses" | "Sudah Cair" | "Diusulkan";
  nominal: number;
}

export interface BosDocument {
  id: string;
  namaDokumen: string;
  nama?: string; // Alias
  tipe: "RKAS" | "LPJ BOS" | "Bukti Transaksi" | "Dokumen Pelaporan";
  anggaran: number;
  realisasi: number;
  tanggal: string;
  pengunggah: string;
  fileUrl?: string;
  keterangan?: string; // Alias
}

export interface ShortcutLink {
  id: string;
  namaLink: string;
  nama?: string; // Alias
  url: string;
  logoIcon?: string;
  keterangan: string;
  deskripsi?: string; // Alias
  favorit?: boolean;
  kategori?: "Kemenag" | "Kemdikbud" | "BAZNAS" | "Umum"; // Alias
}

export interface MeetingAgenda {
  id: string;
  judulAgenda: string;
  pembahasan: string;
  masukanSaran: string;
  keputusan: string;
}

export interface MeetingActionItem {
  id: string;
  tugas: string;
  pic: string;
  deadline: string;
  status: "Belum Dimulai" | "Dalam Proses" | "Menunggu Verifikasi" | "Selesai";
}

export interface Meeting {
  id: string;
  judul?: string; // Alias
  agenda: any; // Flexible
  tanggal: string;
  waktuMulai?: string;
  waktuSelesai?: string;
  waktu?: string; // Alias
  lokasi?: string;
  tempat?: string; // Alias
  pimpinan: string;
  notulen?: string;
  notulis?: string; // Alias
  peserta?: string; 
  daftarHadir?: Array<{ nama: string; hadir: boolean; jabatan: string }>; // Alias (Optional for fallback)
  notulenKasat?: string; // Alias (Optional for fallback)
  lampiran?: {
    audio?: string;
    dokumen?: string;
    daftarHadir?: string;
    foto?: string;
  };
  ringkasanEksekutif?: {
    tujuan: string;
    pokokPembahasan: string[];
    hasilUtama: string;
    keputusanPenting: string[];
  };
  notulenLengkap?: {
    jalannyaRapat: {
      agendaTitle: string;
      pembahasan: string;
      masukan: string;
      keputusan: string;
    }[];
    catatanPenting: string[];
    penutup: string;
  };
  tindakLanjut?: MeetingActionItem[];
  status?: string; // Optional for fallback
}

export interface CalendarEvent {
  id: string;
  judul: string;
  namaKegiatan?: string; // Alias
  tanggal: string;
  tanggalMulai?: string; // Alias
  tanggalSelesai?: string; // Alias
  jenis:
    | "Kegiatan Sekolah"
    | "Rapat"
    | "Pelatihan"
    | "Ujian"
    | "Libur Nasional"
    | "Kegiatan Yayasan"
    | "Deadline BOS"
    | "Deadline DAPODIK"
    | "Deadline PIP";
  kategori?: string; // Alias
  deskripsi?: string;
}

export interface AcademicEvent {
  id: string;
  namaKegiatan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  kategori: string;
}

export interface WorkProgram {
  id: string;
  namaProgram: string;
  unit?: string;
  picUnit?: string; // Alias
  pic?: string;
  target?: string;
  keterangan?: string; // Alias
  anggaran?: number;
  anggaranRencana?: number; // Alias
  realisasiDana?: number; // Alias
  waktu: string;
  progress?: number; 
  status: "Perencanaan" | "Berjalan" | "Sedang Berjalan" | "Selesai" | "Ditunda";
}

export interface AuditLog {
  id: string;
  timestamp: string;
  aktivitas: string;
  modul: string;
  keterangan: string;
}

export interface AuditTrail {
  id: string;
  timestamp: string;
  user: string;
  role: Role;
  aktivitas: string; 
  modul: string; 
  keterangan: string;
}
