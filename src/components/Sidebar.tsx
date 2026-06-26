import React from "react";
import {
  LayoutDashboard,
  Database,
  FileText,
  RefreshCw,
  Award,
  Wallet,
  ExternalLink,
  ClipboardList,
  FolderLock,
  Calendar,
  Compass,
  FileCheck,
  ChevronRight,
} from "lucide-react";
import { Role } from "../types";

interface SidebarProps {
  activeMenu: string;
  setActiveMenu: (menu: string) => void;
  activeSubMenu: string;
  setActiveSubMenu: (subMenu: string) => void;
  userRole: Role;
  setUserRole: (role: Role) => void;
}

export default function Sidebar({
  activeMenu,
  setActiveMenu,
  activeSubMenu,
  setActiveSubMenu,
  userRole,
  setUserRole,
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "database",
      label: "Database Terpadu",
      icon: Database,
      subMenus: [
        { id: "siswa", label: "Data Siswa" },
        { id: "guru", label: "Data Guru & Tendik" },
        { id: "arsip", label: "Arsip Digital" },
      ],
    },
    { id: "pengajuan", label: "Administrasi Pengajuan", icon: FileCheck },
    { id: "dapodik", label: "DAPODIK", icon: RefreshCw },
    { id: "pip", label: "Program PIP", icon: Award },
    { id: "bos", label: "Dana BOS", icon: Wallet },
    { id: "pusat_link", label: "Pusat Link Pintar", icon: ExternalLink },
    { id: "rapat", label: "Rapat & Notulen AI", icon: ClipboardList },
    { id: "kalender", label: "Kalender Akademik", icon: Calendar },
    { id: "program", label: "Program Kerja", icon: Compass },
    { id: "laporan", label: "Laporan Rekapitulasi", icon: FileText },
    { id: "backup", label: "Keamanan & Audit", icon: FolderLock },
  ];

  return (
    <aside className="w-72 bg-slate-900 text-slate-100 flex flex-col h-screen sticky top-0 border-r border-slate-800 z-30">
      {/* Brand Profile Section */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3 bg-slate-950/40">
        <div className="h-10 w-10 rounded-lg bg-[#0B3D91] flex items-center justify-center font-bold text-white text-lg shadow-md shadow-[#0B3D91]/20">
          SC
        </div>
        <div>
          <h1 className="font-bold tracking-tight text-white leading-tight">
            SMART CENDEKIA
          </h1>
          <span className="text-xs text-slate-400 font-mono">
            TU Cendekia BAZNAS
          </span>
        </div>
      </div>

      {/* Role Switcher in Sidebar (Very helpful for simulation!) */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/20">
        <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block mb-1.5">
          Hak Akses Pengguna
        </label>
        <select
          value={userRole}
          onChange={(e) => {
            const role = e.target.value as Role;
            setUserRole(role);
          }}
          className="w-full bg-slate-800 border border-slate-700 text-sm text-slate-100 rounded-md py-1.5 px-2.5 focus:outline-none focus:ring-1 focus:ring-[#0B3D91] cursor-pointer"
        >
          {Object.values(Role).map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <span className="text-[10px] text-slate-500 mt-1 block italic">
          *Ubah peran untuk mencoba otorisasi
        </span>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isSelected = activeMenu === item.id;

          return (
            <div key={item.id} className="space-y-0.5">
              <button
                onClick={() => {
                  setActiveMenu(item.id);
                  if (item.subMenus && item.subMenus.length > 0) {
                    setActiveSubMenu(item.subMenus[0].id);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isSelected
                    ? "bg-[#0B3D91] text-white shadow-md shadow-[#0B3D91]/20"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <IconComponent
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isSelected
                        ? "text-white scale-110"
                        : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.subMenus && item.subMenus.length > 0 && (
                  <ChevronRight
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                      isSelected ? "rotate-90 text-white" : ""
                    }`}
                  />
                )}
              </button>

              {/* Submenus if selected and exists */}
              {item.subMenus && isSelected && (
                <div className="pl-9 pr-2 py-1 space-y-1 border-l border-slate-800 ml-6 my-1">
                  {item.subMenus.map((sub) => {
                    const isSubSelected = activeSubMenu === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => setActiveSubMenu(sub.id)}
                        className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                          isSubSelected
                            ? "bg-slate-800 text-white font-semibold border-l-2 border-[#0B3D91] pl-2"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/30"
                        }`}
                      >
                        {sub.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer Branding */}
      <div className="p-4 border-t border-slate-800 text-center bg-slate-950/30">
        <p className="text-[10px] text-slate-500 font-mono">
          Sekolah Cendekia BAZNAS
        </p>
        <p className="text-[9px] text-slate-600 font-mono mt-0.5">
          v1.4.0 (2026) Digital Boarding
        </p>
      </div>
    </aside>
  );
}
