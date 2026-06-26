import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const STORAGE_FILE = path.join(process.cwd(), "db_storage.json");

// Lazy load Gemini AI to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined. AI features will run in sandbox mock mode.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Function to read state from storage
function getStoredState() {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const data = fs.readFileSync(STORAGE_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading storage file, falling back to default:", error);
  }
  return null;
}

// Function to write state to storage
function saveStoredState(state: any) {
  try {
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(state, null, 2), "utf-8");
    return true;
  } catch (error) {
    console.error("Error writing storage file:", error);
    return false;
  }
}

// API Routes
// 1. Get entire app state
app.get("/api/state", async (req, res) => {
  let state = getStoredState();
  if (!state) {
    // If empty, import initial mock data dynamically
    try {
      const {
        initialStudents,
        initialStaff,
        initialArchives,
        initialSubmissions,
        initialDapodikSyncs,
        initialPipRecipients,
        initialBosDocuments,
        initialShortcutLinks,
        initialMeetings,
        initialCalendarEvents,
        initialWorkPrograms,
        initialAuditLogs,
      } = await import("./src/data");

      state = {
        students: initialStudents,
        staff: initialStaff,
        archives: initialArchives,
        submissions: initialSubmissions,
        dapodikSyncs: initialDapodikSyncs,
        pipRecipients: initialPipRecipients,
        bosDocuments: initialBosDocuments,
        shortcutLinks: initialShortcutLinks,
        meetings: initialMeetings,
        calendarEvents: initialCalendarEvents,
        workPrograms: initialWorkPrograms,
        auditLogs: initialAuditLogs,
        profile: {
          schoolName: "Sekolah Cendekia BAZNAS",
          logoUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=80",
          bannerUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80",
          currentUser: "Abdul Rozak, S.Hum.",
          currentRole: "Admin TU",
        },
      };
      saveStoredState(state);
    } catch (err) {
      console.error("Error importing default data:", err);
      return res.status(500).json({ error: "Failed to initialize state" });
    }
  }
  res.json(state);
});

// 2. Save entire or partial state
app.post("/api/state", (req, res) => {
  const currentState = getStoredState() || {};
  const newState = { ...currentState, ...req.body };
  const success = saveStoredState(newState);
  if (success) {
    res.json({ success: true, message: "State saved successfully" });
  } else {
    res.status(500).json({ error: "Failed to save state" });
  }
});

// 3. Reset state to default
app.post("/api/state/reset", async (req, res) => {
  try {
    const {
      initialStudents,
      initialStaff,
      initialArchives,
      initialSubmissions,
      initialDapodikSyncs,
      initialPipRecipients,
      initialBosDocuments,
      initialShortcutLinks,
      initialMeetings,
      initialCalendarEvents,
      initialWorkPrograms,
      initialAuditLogs,
    } = await import("./src/data");

    const state = {
      students: initialStudents,
      staff: initialStaff,
      archives: initialArchives,
      submissions: initialSubmissions,
      dapodikSyncs: initialDapodikSyncs,
      pipRecipients: initialPipRecipients,
      bosDocuments: initialBosDocuments,
      shortcutLinks: initialShortcutLinks,
      meetings: initialMeetings,
      calendarEvents: initialCalendarEvents,
      workPrograms: initialWorkPrograms,
      auditLogs: [
        {
          id: `AUD_RESET_${Date.now()}`,
          timestamp: new Date().toISOString(),
          user: "bagusarta01@gmail.com",
          role: "Super Admin",
          aktivitas: "Restore Data",
          modul: "Sistem",
          keterangan: "Sistem di-restore ke data set standar bawaan pabrik.",
        },
        ...initialAuditLogs,
      ],
      profile: {
        schoolName: "Sekolah Cendekia BAZNAS",
        logoUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=80",
        bannerUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80",
        currentUser: "Abdul Rozak, S.Hum.",
        currentRole: "Admin TU",
      },
    };
    saveStoredState(state);
    res.json({ success: true, message: "Database re-initialized to standard data.", state });
  } catch (err) {
    console.error("Error resetting database:", err);
    res.status(500).json({ error: "Failed to reset database" });
  }
});

// 4. Gemini AI Chat Assistant (with local RAG context)
app.post("/api/ai/chat", async (req, res) => {
  const { messages, userRole } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  // Retrieve current database context
  const state = getStoredState() || {};
  const studentCount = state.students?.length || 0;
  const staffCount = state.staff?.length || 0;
  const archiveCount = state.archives?.length || 0;
  const submissionCount = state.submissions?.length || 0;

  const meetingTitles = (state.meetings || []).map((m: any) => `- ${m.judul} (${m.tanggal})`).join("\n");
  const programTitles = (state.workPrograms || []).map((p: any) => `- ${p.namaProgram} (${p.progress}% - ${p.status})`).join("\n");
  const links = (state.shortcutLinks || []).map((l: any) => `- ${l.namaLink}: ${l.url}`).join("\n");

  const recentSubmissions = (state.submissions || [])
    .slice(0, 3)
    .map((s: any) => `- PIC: ${s.picName}, Kegiatan: ${s.namaKegiatan}, Status: ${s.status}, Dana: Rp ${s.pengajuanDana.toLocaleString()}`)
    .join("\n");

  const systemInstruction = `Anda adalah "AI SMART CENDEKIA", asisten pintar berdedikasi untuk Sekolah Cendekia BAZNAS (sekolah boarding gratis berasrama untuk kaum dhuafa binaan BAZNAS).
Tugas Anda adalah melayani admin Tata Usaha, Guru, dan Manajemen dalam mengelola arsip, laporan, membuat draft, ringkasan, pencarian, dan penyusunan administrasi sekolah.

BERIKUT ADALAH STATISTIK & DATA GROUND TRUTH AKTIF SEKOLAH SAAT INI (Gunakan data ini untuk menjawab pertanyaan secara Faktual, akurat, dan mendetail):
- Jumlah Siswa Aktif: ${studentCount} orang
- Jumlah Guru & Tenaga Kependidikan: ${staffCount} orang
- Jumlah Berkas di Arsip Digital: ${archiveCount} berkas
- Jumlah Pengajuan Administrasi: ${submissionCount} kasus

DAFTAR RAPAT TERBARU:
${meetingTitles || "Belum ada rapat terdokumentasi"}

PROGRAM KERJA SEKOLAH:
${programTitles || "Belum ada program kerja terdaftar"}

SISTEM PENGAJUAN TERBARU:
${recentSubmissions || "Belum ada pengajuan baru"}

SHORTCUT LINK PENTING:
${links || "Belum ada shortcut link"}

PANDUAN RESPONS:
1. Jawablah menggunakan Bahasa Indonesia yang formal, sopan, penuh kehangatan, profesional, dan ringkas.
2. Jika pengguna meminta bantuan mencuri dokumen, sampaikan rincian metadata dokumen yang cocok dari database di atas.
3. Jika pengguna meminta "Draft Laporan", buatkan draft ringkas terstruktur (seperti draf laporan BOS, PIP, atau DAPODIK) yang rapih dengan format Markdown.
4. Anda dapat memberikan rekomendasi tindak lanjut, ringkasan data, pencarian arsip, atau draf surat dinas yang elegan.
5. Bila kunci API Gemini tidak aktif (mode simulasi), asisten akan memberitahu bahwa respons ini berasal dari simulator cerdas.`;

  const ai = getGeminiClient();
  if (!ai) {
    // Return friendly fallback response in case there is no API key configured
    const lastMessage = messages[messages.length - 1]?.content || "";
    const lowercaseMsg = lastMessage.toLowerCase();
    let reply = "Halo! Saya adalah AI SMART CENDEKIA Simulator. Kunci API Gemini belum dikonfigurasi di panel Secrets. Namun, saya dapat membantu mensimulasikan tugas Anda.\n\n";

    if (lowercaseMsg.includes("siswa") || lowercaseMsg.includes("murid")) {
      reply += `Saat ini terdata **${studentCount} siswa aktif** di Sekolah Cendekia BAZNAS. Siswa-siswa kami dididik dengan kurikulum boarding terintegrasi. Beberapa berkas penting seperti Akta Lahir dan Kartu Keluarga Ahmad Fauzi dkk telah lengkap di Arsip Digital.`;
    } else if (lowercaseMsg.includes("rapat") || lowercaseMsg.includes("notulen")) {
      reply += `Ada rapat bertema **"${state.meetings?.[0]?.judul || 'Evaluasi'}"** pada tanggal ${state.meetings?.[0]?.tanggal || 'terbaru'}. Saya bisa membantu menyusun draf notulen dan tindak lanjut tugas (PIC) dengan cepat jika kunci API diaktifkan.`;
    } else if (lowercaseMsg.includes("draft") || lowercaseMsg.includes("surat") || lowercaseMsg.includes("laporan")) {
      reply += `Berikut draf surat dinas sederhana (simulasi):\n\n**SEKOLAH CENDEKIA BAZNAS**\n*Jl. Raya Cemplang, Cibungbulang, Bogor*\n\nNomor: 045/SCB-TU/VI/2026\nPerihal: Permohonan Sinkronisasi DAPODIK\n\nKepada Yth,\nKepala Dinas Pendidikan Kabupaten Bogor\n\nDengan hormat, mohon bantuannya untuk menyetujui sinkronisasi Dapodik terbaru kami guna penyaluran bantuan PIP tepat sasaran...`;
    } else {
      reply += `Saya dapat membaca data sekolah secara real-time! Kami memiliki ${studentCount} siswa, ${staffCount} guru, dan ${archiveCount} arsip digital. Ajukan pertanyaan seputar administrasi sekolah, dan saya siap membantu!`;
    }

    // Delay simulation
    await new Promise((resolve) => setTimeout(resolve, 800));
    return res.json({ text: reply });
  }

  try {
    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: `AI Error: ${error.message || "Gagal menghubungi Gemini"}` });
  }
});

// 5. AI Meeting Summarizer & Action Item Extractor
app.post("/api/ai/meeting-summarize", async (req, res) => {
  const { title, agenda, transcriptMock, filename } = req.body;

  const prompt = `Lakukan analisis mendalam terhadap transkrip rekaman rapat / catatan agenda rapat berikut ini.
Informasi Rapat:
- Judul Rapat: ${title || "Rapat Sekolah Cendekia BAZNAS"}
- Agenda: ${JSON.stringify(agenda || [])}
- Catatan Tambahan / Suara Terdeteksi (Transkrip): "${transcriptMock || "Diskusi mendalam mengenai anggaran BOS, jadwal ujian, dan tindak lanjut guru."}"
- Nama Berkas Rekaman: ${filename || "recording.mp3"}

Tolong buatkan dokumen komprehensif dalam format JSON yang valid dengan properti sebagai berikut:
1. "ringkasanEksekutif": objek yang berisi properti:
   - "tujuan": string
   - "pokokPembahasan": array of string
   - "hasilUtama": string
   - "keputusanPenting": array of string
2. "notulenLengkap": objek yang berisi properti:
   - "jalannyaRapat": array of objek (tiap objek memiliki "agendaTitle", "pembahasan", "masukan", "keputusan")
   - "catatanPenting": array of string
   - "penutup": string
3. "tindakLanjut": array of objek tindak lanjut yang terdeteksi (tiap objek memiliki "tugas", "pic", "deadline" dalam format YYYY-MM-DD, "status" bernilai "Belum Dimulai")

Mohon kembalikan respons murni berupa kode JSON valid tanpa menyertakan block pembungkus markdown (\`\`\`json ... \`\`\`). Pastikan JSON tervalidasi dengan baik.`;

  const ai = getGeminiClient();
  if (!ai) {
    // Mode simulasi jika API key tidak tersedia
    const defaultResponse = {
      ringkasanEksekutif: {
        tujuan: `Mengatur penyelesaian ${title || 'rencana kerja'} dan mengalokasikan PIC kegiatan sekolah secara terstruktur.`,
        pokokPembahasan: [
          "Alokasi anggaran kegiatan operasional",
          "Distribusi tugas dan tanggung jawab panitia pelaksana",
          "Penetapan timeline dan deadline kritis",
        ],
        hasilUtama: "Rapat berlangsung lancar dan menyepakati pembagian PIC serta komitmen deadline 14 hari.",
        keputusanPenting: [
          "Menugaskan Abdul Rozak sebagai PIC utama dokumen penunjang.",
          "Menyepakati tanggal deadline tindak lanjut maksimal awal bulan depan.",
        ],
      },
      notulenLengkap: {
        jalannyaRapat: [
          {
            agendaTitle: "Pembahasan Program & Pengadaan",
            pembahasan: "Membahas rincian barang, RAB, serta kesiapan proposal pendukung.",
            masukan: "Keuangan meminta agar bukti pembayaran diunggah tepat waktu agar pelaporan LPJ lancar.",
            keputusan: "Menggunakan sisa dana BOS untuk kebutuhan mendesak.",
          },
        ],
        catatanPenting: [
          "Dokumen pendukung wajib diunggah dalam format PDF/Excel.",
        ],
        penutup: "Rapat ditutup oleh Kepala Sekolah dengan doa penutup majelis.",
      },
      tindakLanjut: [
        {
          tugas: `Penyusunan berkas administrasi & LPJ kegiatan - ${title || "Rapat"}`,
          pic: "Abdul Rozak, S.Hum.",
          deadline: "2026-07-05",
          status: "Belum Dimulai",
        },
        {
          tugas: "Melakukan sinkronisasi silang berkas data di DAPODIK",
          pic: "Siti Rahmawati, S.Pd.",
          deadline: "2026-07-08",
          status: "Belum Dimulai",
        },
      ],
    };
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return res.json(defaultResponse);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text.trim());
    res.json(parsed);
  } catch (err: any) {
    console.error("Gemini Summarize Error:", err);
    res.status(500).json({ error: "Failed to generate AI minutes. Please retry." });
  }
});

// Vite Setup (Development vs Production serving)
if (process.env.NODE_ENV !== "production") {
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[DEV SERVER] SMART CENDEKIA running at http://0.0.0.0:${PORT}`);
    });
  });
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[PROD SERVER] SMART CENDEKIA running on port ${PORT}`);
  });
}
