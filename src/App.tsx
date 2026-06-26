import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import DashboardView from "./components/DashboardView";
import DatabaseTerpaduView from "./components/DatabaseTerpaduView";
import AdministrasiPengajuanView from "./components/AdministrasiPengajuanView";
import DapodikView from "./components/DapodikView";
import PipView from "./components/PipView";
import BosView from "./components/BosView";
import OtherModulesView from "./components/OtherModulesView";
import AiAssistantChat from "./components/AiAssistantChat";
import RapatNotulenView from "./components/RapatNotulenView";

import {
  Role,
  Student,
  Staff,
  Archive,
  Submission,
  DapodikSync,
  PipRecipient,
  BosDocument,
  ShortcutLink,
  Meeting,
  CalendarEvent,
  WorkProgram,
  AuditLog,
  AuditTrail,
} from "./types";

import {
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
} from "./data";

import { MessageSquare, Bot, ArrowLeft } from "lucide-react";

export default function App() {
  const [activeMenu, setActiveMenuState] = useState("dashboard");
  const [activeSubMenu, setActiveSubMenu] = useState("siswa");
  const [menuHistory, setMenuHistory] = useState<string[]>([]);
  const [userRole, setUserRole] = useState<Role>(Role.SUPER_ADMIN);

  // Custom navigation that saves history
  const handleSetActiveMenu = (newMenu: string) => {
    if (newMenu === activeMenu) return;
    setMenuHistory((prev) => {
      // Avoid duplicating consecutive states
      if (prev.length > 0 && prev[prev.length - 1] === activeMenu) {
        return prev;
      }
      return [...prev, activeMenu];
    });
    setActiveMenuState(newMenu);
  };

  const handleGoBack = () => {
    if (menuHistory.length > 0) {
      const prevMenu = menuHistory[menuHistory.length - 1];
      setMenuHistory((prev) => prev.slice(0, -1));
      setActiveMenuState(prevMenu);
    }
  };

  // Profile states
  const [schoolName, setSchoolName] = useState("Sekolah Cendekia BAZNAS Bogor");
  const [logoUrl, setLogoUrl] = useState("https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=80");
  const [bannerUrl, setBannerUrl] = useState("https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80");
  const [currentUser, setCurrentUser] = useState("Abdul Rozak, S.Hum.");

  // Data states
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [staff, setStaff] = useState<Staff[]>(initialStaff);
  const [archives, setArchives] = useState<Archive[]>(initialArchives);
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions);
  const [dapodikSyncs, setDapodikSyncs] = useState<DapodikSync[]>(initialDapodikSyncs);
  const [pipRecipients, setPipRecipients] = useState<PipRecipient[]>(initialPipRecipients);
  const [bosDocuments, setBosDocuments] = useState<BosDocument[]>(initialBosDocuments);
  const [shortcutLinks, setShortcutLinks] = useState<ShortcutLink[]>(initialShortcutLinks);
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(initialCalendarEvents);
  const [workPrograms, setWorkPrograms] = useState<WorkProgram[]>(initialWorkPrograms);
  const [auditLogs, setAuditLogs] = useState<AuditTrail[]>(initialAuditLogs);

  // Floating AI Chat
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState<Array<{ id: string; text: string; date: string; type: "alert" | "info" | "success" }>>([
    { id: "1", text: "Pelaporan LPJ Dana BOS Reguler Tahap 1 mendekati batas akhir (30 Juni)", date: "2026-06-25", type: "alert" },
    { id: "2", text: "Pengajuan dana LKS Cendekia 2026 disetujui Bagian Keuangan", date: "2026-06-24", type: "success" },
    { id: "3", text: "Pendaftaran siswa dhuafa baru angkatan 11 sinkron valid dengan DTKS Kemensos", date: "2026-06-24", type: "info" }
  ]);

  // Keyboard Escape listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isAiOpen) {
          setIsAiOpen(false);
          return;
        }

        const isInputFocused = document.activeElement && (
          document.activeElement.tagName === "INPUT" || 
          document.activeElement.tagName === "TEXTAREA" ||
          document.activeElement.getAttribute("contenteditable") === "true"
        );

        if (isInputFocused) {
          (document.activeElement as HTMLElement).blur();
          return;
        }

        if (menuHistory.length > 0) {
          handleGoBack();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuHistory, activeMenu, isAiOpen]);

  // Load state from backend on mount
  useEffect(() => {
    fetch("/api/state")
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat state dari server");
        return res.json();
      })
      .then((data) => {
        if (data.students) setStudents(data.students);
        if (data.staff) setStaff(data.staff);
        if (data.archives) setArchives(data.archives);
        if (data.submissions) setSubmissions(data.submissions);
        if (data.dapodikSyncs) setDapodikSyncs(data.dapodikSyncs);
        if (data.pipRecipients) setPipRecipients(data.pipRecipients);
        if (data.bosDocuments) setBosDocuments(data.bosDocuments);
        if (data.shortcutLinks) setShortcutLinks(data.shortcutLinks);
        if (data.meetings) setMeetings(data.meetings);
        if (data.calendarEvents) setCalendarEvents(data.calendarEvents);
        if (data.workPrograms) setWorkPrograms(data.workPrograms);
        if (data.auditLogs) setAuditLogs(data.auditLogs);
        if (data.profile) {
          if (data.profile.schoolName) setSchoolName(data.profile.schoolName);
          if (data.profile.logoUrl) setLogoUrl(data.profile.logoUrl);
          if (data.profile.bannerUrl) setBannerUrl(data.profile.bannerUrl);
          if (data.profile.currentUser) setCurrentUser(data.profile.currentUser);
        }
      })
      .catch((err) => console.log("Menggunakan data fallback lokal: ", err));
  }, []);

  // Save changes helper
  const handlePersistChange = (updatedFields: any) => {
    const fullState = {
      students,
      staff,
      archives,
      submissions,
      dapodikSyncs,
      pipRecipients,
      bosDocuments,
      shortcutLinks,
      meetings,
      calendarEvents,
      workPrograms,
      auditLogs,
      profile: {
        schoolName,
        logoUrl,
        bannerUrl,
        currentUser,
      },
      ...updatedFields,
    };

    fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullState),
    }).catch((err) => console.error("Simpan cloud gagal:", err));
  };

  // Add Log helper
  const addAuditLog = (aktivitas: string, modul: string, keterangan: string) => {
    const newLog: AuditTrail = {
      id: `AUD${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString(),
      user: currentUser,
      role: userRole,
      aktivitas,
      modul,
      keterangan,
    };

    const nextLogs = [newLog, ...auditLogs];
    setAuditLogs(nextLogs);
    handlePersistChange({ auditLogs: nextLogs });
  };

  // Trigger State update helpers
  const handleUpdateStudents = (list: Student[]) => {
    setStudents(list);
    handlePersistChange({ students: list });
  };

  const handleUpdateStaff = (list: Staff[]) => {
    setStaff(list);
    handlePersistChange({ staff: list });
  };

  const handleUpdateArchives = (list: Archive[]) => {
    setArchives(list);
    handlePersistChange({ archives: list });
  };

  const handleUpdateSubmissions = (list: Submission[]) => {
    setSubmissions(list);
    handlePersistChange({ submissions: list });
  };

  const handleUpdateSyncs = (list: DapodikSync[]) => {
    setDapodikSyncs(list);
    handlePersistChange({ dapodikSyncs: list });
  };

  const handleUpdatePip = (list: PipRecipient[]) => {
    setPipRecipients(list);
    handlePersistChange({ pipRecipients: list });
  };

  const handleUpdateBos = (list: BosDocument[]) => {
    setBosDocuments(list);
    handlePersistChange({ bosDocuments: list });
  };

  const handleUpdateShortcuts = (list: ShortcutLink[]) => {
    setShortcutLinks(list);
    handlePersistChange({ shortcutLinks: list });
  };

  const handleUpdateEvents = (list: CalendarEvent[]) => {
    setCalendarEvents(list);
    handlePersistChange({ calendarEvents: list });
  };

  const handleUpdateMeetings = (list: Meeting[]) => {
    setMeetings(list);
    handlePersistChange({ meetings: list });
  };

  const handleUpdatePrograms = (list: WorkProgram[]) => {
    setWorkPrograms(list);
    handlePersistChange({ workPrograms: list });
  };

  const handleResetDatabase = () => {
    fetch("/api/state/reset", { method: "POST" })
      .then(() => window.location.reload())
      .catch((err) => console.error(err));
  };

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans antialiased relative">
      {/* Sidebar navigation */}
      <Sidebar
        activeMenu={activeMenu}
        setActiveMenu={handleSetActiveMenu}
        activeSubMenu={activeSubMenu}
        setActiveSubMenu={setActiveSubMenu}
        userRole={userRole}
        setUserRole={setUserRole}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          schoolName={schoolName}
          logoUrl={logoUrl}
          bannerUrl={bannerUrl}
          currentUser={currentUser}
          currentRole={userRole}
          notifications={notifications}
          onClearNotifications={() => setNotifications([])}
          onUpdateProfile={(data) => {
            if (data.schoolName) setSchoolName(data.schoolName);
            if (data.logoUrl) setLogoUrl(data.logoUrl);
            if (data.bannerUrl) setBannerUrl(data.bannerUrl);
            if (data.currentUser) setCurrentUser(data.currentUser);
            handlePersistChange({
              profile: {
                schoolName: data.schoolName || schoolName,
                logoUrl: data.logoUrl || logoUrl,
                bannerUrl: data.bannerUrl || bannerUrl,
                currentUser: data.currentUser || currentUser,
              },
            });
            addAuditLog("Edit Data", "Sistem", "Memperbarui identitas dan cover banner sekolah.");
          }}
        />

        {/* Content View Canvas */}
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto pb-24">
          {menuHistory.length > 0 && (
            <div className="mb-6 flex items-center justify-between">
              <button
                type="button"
                onClick={handleGoBack}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 rounded-lg shadow-2xs transition-all cursor-pointer group"
                title="Tekan tombol Esc di keyboard untuk kembali"
              >
                <ArrowLeft className="h-4 w-4 text-gray-500 group-hover:-translate-x-0.5 transition-transform" />
                <span>Kembali <span className="ml-1 text-[10px] bg-gray-100 text-gray-500 border border-gray-200 px-1.5 py-0.5 rounded font-mono font-medium">Esc</span></span>
              </button>
              
              <span className="text-[10px] text-gray-400 font-medium">
                Sistem Terpadu SMART CENDEKIA
              </span>
            </div>
          )}

          {activeMenu === "dashboard" && (
            <DashboardView
              students={students}
              staff={staff}
              archives={archives}
              submissions={submissions}
              pipRecipients={pipRecipients}
              bosDocuments={bosDocuments}
            />
          )}

          {activeMenu === "database" && (
            <DatabaseTerpaduView
              activeSubMenu={activeSubMenu}
              students={students}
              staff={staff}
              archives={archives}
              userRole={userRole}
              onUpdateStudents={handleUpdateStudents}
              onUpdateStaff={handleUpdateStaff}
              onUpdateArchives={handleUpdateArchives}
              onAddAuditLog={addAuditLog}
            />
          )}

          {activeMenu === "pengajuan" && (
            <AdministrasiPengajuanView
              submissions={submissions}
              userRole={userRole}
              currentUser={currentUser}
              onUpdateSubmissions={handleUpdateSubmissions}
              onAddAuditLog={addAuditLog}
            />
          )}

          {activeMenu === "dapodik" && (
            <DapodikView
              dapodikSyncs={dapodikSyncs}
              userRole={userRole}
              onUpdateSyncs={handleUpdateSyncs}
              onAddAuditLog={addAuditLog}
            />
          )}

          {activeMenu === "pip" && (
            <PipView
              pipRecipients={pipRecipients}
              userRole={userRole}
              onUpdatePip={handleUpdatePip}
              onAddAuditLog={addAuditLog}
            />
          )}

          {activeMenu === "bos" && (
            <BosView
              bosDocuments={bosDocuments}
              userRole={userRole}
              onUpdateBos={handleUpdateBos}
              onAddAuditLog={addAuditLog}
            />
          )}

          {activeMenu === "rapat" && (
            <RapatNotulenView
              meetings={meetings}
              userRole={userRole}
              onUpdateMeetings={handleUpdateMeetings}
              onAddAuditLog={addAuditLog}
            />
          )}

          {/* Map Remaining menus dynamically in consolidated OtherModulesView */}
          {["pusat_link", "kalender", "program", "laporan", "backup"].includes(activeMenu) && (
            <OtherModulesView
              activeMenu={activeMenu}
              shortcutLinks={shortcutLinks}
              academicEvents={calendarEvents as any} // Direct cast fallback
              workPrograms={workPrograms}
              auditLogs={auditLogs as any}
              userRole={userRole}
              onUpdateShortcuts={handleUpdateShortcuts}
              onUpdateEvents={handleUpdateEvents}
              onUpdatePrograms={handleUpdatePrograms}
              onResetDatabase={handleResetDatabase}
              onAddAuditLog={addAuditLog}
            />
          )}
        </main>
      </div>

      {/* Floating AI chat trigger button */}
      <button
        onClick={() => setIsAiOpen(true)}
        className="fixed bottom-6 right-6 h-12 w-12 bg-[#0B3D91] hover:bg-[#072F73] text-white rounded-full shadow-lg shadow-[#0B3D91]/30 flex items-center justify-center cursor-pointer transition-all hover:scale-105 z-40"
        title="Buka Asisten Pintar AI"
      >
        <MessageSquare className="h-6 w-6" />
      </button>

      {/* Floating sliding drawer */}
      <AiAssistantChat isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
}
