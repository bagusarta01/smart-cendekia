import React, { useState, useRef, useEffect } from "react";
import { Bell, Settings, User, LogOut, CheckCircle, AlertTriangle, Upload, Eye, Folder, Search } from "lucide-react";
import { Role } from "../types";

interface HeaderProps {
  schoolName: string;
  logoUrl: string;
  bannerUrl: string;
  currentUser: string;
  currentRole: Role;
  onUpdateProfile: (data: {
    schoolName?: string;
    logoUrl?: string;
    bannerUrl?: string;
    currentUser?: string;
  }) => void;
  notifications: Array<{ id: string; text: string; date: string; type: "alert" | "info" | "success" }>;
  onClearNotifications: () => void;
}

export default function Header({
  schoolName,
  logoUrl,
  bannerUrl,
  currentUser,
  currentRole,
  onUpdateProfile,
  notifications,
  onClearNotifications,
}: HeaderProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [formSchool, setFormSchool] = useState(schoolName);
  const [formUser, setFormUser] = useState(currentUser);
  const [formLogo, setFormLogo] = useState(logoUrl);
  const [formBanner, setFormBanner] = useState(bannerUrl);

  const [showSourcePicker, setShowSourcePicker] = useState<'logo' | 'banner' | null>(null);
  const [showGoogleDrivePicker, setShowGoogleDrivePicker] = useState<'logo' | 'banner' | null>(null);
  const [driveSearchQuery, setDriveSearchQuery] = useState("");
  const [driveActiveTab, setDriveActiveTab] = useState<'my-drive' | 'shared' | 'recent'>('my-drive');
  const [selectedDriveFileId, setSelectedDriveFileId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Esc listener to close pickers or settings
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showGoogleDrivePicker) {
          setShowGoogleDrivePicker(null);
          setSelectedDriveFileId(null);
          e.stopPropagation();
        } else if (showSourcePicker) {
          setShowSourcePicker(null);
          e.stopPropagation();
        } else if (showSettings) {
          setShowSettings(false);
          e.stopPropagation();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, true); // Use capture phase to prevent double trigger
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [showGoogleDrivePicker, showSourcePicker, showSettings]);

  const googleDriveFiles = [
    {
      id: "g-logo-1",
      name: "Logo Cendekia Utama (Warna Resmi).png",
      url: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=80",
      type: "logo",
      category: "my-drive",
      size: "1.2 MB",
      updated: "25 Jun 2026",
    },
    {
      id: "g-logo-2",
      name: "Logo SMART Cendekia BAZNAS (Emas).png",
      url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=80",
      type: "logo",
      category: "my-drive",
      size: "945 KB",
      updated: "24 Jun 2026",
    },
    {
      id: "g-logo-3",
      name: "Logo SCB Lingkaran Modern.png",
      url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=120&auto=format&fit=crop&q=80",
      type: "logo",
      category: "shared",
      size: "1.5 MB",
      updated: "10 Mei 2026",
    },
    {
      id: "g-banner-1",
      name: "Cover Banner Gerbang Utama SCB.jpg",
      url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80",
      type: "banner",
      category: "my-drive",
      size: "4.1 MB",
      updated: "25 Jun 2026",
    },
    {
      id: "g-banner-2",
      name: "Cover Lapangan Serbaguna.jpg",
      url: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80",
      type: "banner",
      category: "shared",
      size: "3.8 MB",
      updated: "15 Apr 2026",
    },
    {
      id: "g-banner-3",
      name: "Cover Perpustakaan Digital SCB.jpg",
      url: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200&auto=format&fit=crop&q=80",
      type: "banner",
      category: "recent",
      size: "5.2 MB",
      updated: "Kemarin",
    },
  ];

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && showSourcePicker) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (showSourcePicker === 'logo') {
          setFormLogo(result);
        } else if (showSourcePicker === 'banner') {
          setFormBanner(result);
        }
        setShowSourcePicker(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerLocalUpload = (target: 'logo' | 'banner') => {
    setShowSourcePicker(target);
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 50);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      schoolName: formSchool,
      currentUser: formUser,
      logoUrl: formLogo,
      bannerUrl: formBanner,
    });
    setShowSettings(false);
  };

  // Mock Upload simulation
  const simulateLogoUpload = () => {
    const logos = [
      "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=120&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=120&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=120&auto=format&fit=crop&q=80"
    ];
    const chosen = logos[Math.floor(Math.random() * logos.length)];
    setFormLogo(chosen);
  };

  const simulateBannerUpload = () => {
    const banners = [
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200&auto=format&fit=crop&q=80"
    ];
    const chosen = banners[Math.floor(Math.random() * banners.length)];
    setFormBanner(chosen);
  };

  return (
    <header className="bg-white border-b border-gray-100 flex flex-col relative z-20">
      {/* School Banner Section (Editable) */}
      <div 
        className="h-28 w-full bg-cover bg-center relative transition-all duration-300 flex items-end px-8 py-4 text-white"
        style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.65)), url(${bannerUrl})` }}
      >
        <button 
          onClick={() => {
            setFormBanner(bannerUrl);
            setFormSchool(schoolName);
            setFormUser(currentUser);
            setFormLogo(logoUrl);
            setShowSettings(true);
          }}
          className="absolute top-3 right-3 text-xs bg-black/50 hover:bg-black/80 backdrop-blur-sm text-white px-2.5 py-1.5 rounded flex items-center gap-1 transition-all"
        >
          <Upload className="h-3 w-3" />
          <span>Ganti Cover</span>
        </button>

        <div className="flex items-center gap-4">
          <div className="h-16 w-16 bg-white rounded-lg p-1 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
            <img 
              src={logoUrl} 
              alt="Logo Sekolah" 
              className="h-full w-full object-cover rounded" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <span className="text-xs uppercase font-mono tracking-wider text-blue-300 font-semibold bg-blue-900/35 px-2 py-0.5 rounded">
              SISTEM MANAJEMEN TATA USAHA TERPADU
            </span>
            <h2 className="text-xl font-bold tracking-tight text-white">{schoolName}</h2>
          </div>
        </div>
      </div>

      {/* Top Header Control Bar */}
      <div className="px-8 py-3.5 flex items-center justify-between shadow-xs">
        {/* Breadcrumb / Status */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          <span className="text-xs font-mono text-gray-500">
            Sistem Sinkron & Aktif | Peran Aktif: <strong className="text-[#0B3D91] font-medium">{currentRole}</strong>
          </span>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications Trigger */}
          <div className="relative">
            <button 
              onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-all relative"
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full"></span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotificationDropdown && (
              <div className="absolute right-0 mt-2.5 w-80 bg-white border border-gray-100 rounded-lg shadow-xl py-2 z-50 animate-in fade-in-50 duration-200">
                <div className="px-4 py-2 border-b border-gray-50 flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-gray-800">Notifikasi Terbaru</h4>
                  {notifications.length > 0 && (
                    <button 
                      onClick={() => {
                        onClearNotifications();
                        setShowNotificationDropdown(false);
                      }}
                      className="text-[11px] text-[#0B3D91] hover:underline"
                    >
                      Hapus Semua
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      Tidak ada notifikasi baru
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className="px-4 py-2.5 hover:bg-slate-50 flex items-start gap-2.5 border-b border-gray-50">
                        {notif.type === "alert" ? (
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="text-xs text-gray-700 leading-snug">{notif.text}</p>
                          <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">{notif.date}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Info */}
          <div className="flex items-center gap-3 pl-4 border-l border-gray-100">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800 leading-tight">{currentUser}</p>
              <span className="text-[11px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                {currentRole}
              </span>
            </div>
            <div className="h-9 w-9 bg-[#0B3D91]/10 rounded-full flex items-center justify-center text-[#0B3D91] font-semibold">
              <User className="h-4 w-4" />
            </div>

            {/* Config Button */}
            <button 
              onClick={() => {
                setFormSchool(schoolName);
                setFormUser(currentUser);
                setFormLogo(logoUrl);
                setFormBanner(bannerUrl);
                setShowSettings(true);
              }}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded"
              title="Pengaturan SMART CENDEKIA"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Settings Dialog Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-[#0B3D91] px-6 py-4 text-white flex items-center justify-between">
              <h3 className="font-bold text-base">Pengaturan Identitas Sekolah</h3>
              <button 
                onClick={() => setShowSettings(false)}
                className="text-white/80 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Nama Sekolah
                </label>
                <input 
                  type="text" 
                  value={formSchool}
                  onChange={(e) => setFormSchool(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Nama Administrator Utama
                </label>
                <input 
                  type="text" 
                  value={formUser}
                  onChange={(e) => setFormUser(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91] focus:outline-none"
                  required
                />
              </div>

              {/* Logo Upload Simulation */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1 flex justify-between">
                  <span>URL Logo Sekolah</span>
                  <button 
                    type="button" 
                    onClick={() => setShowSourcePicker('logo')}
                    className="text-[11px] text-[#0B3D91] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="h-2.5 w-2.5" /> Upload Gambar
                  </button>
                </label>
                <input 
                  type="text" 
                  value={formLogo}
                  onChange={(e) => setFormLogo(e.target.value)}
                  className="w-full text-xs font-mono border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91] focus:outline-none"
                  required
                />
              </div>

              {/* Banner Upload Simulation */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1 flex justify-between">
                  <span>URL Cover Banner</span>
                  <button 
                    type="button" 
                    onClick={() => setShowSourcePicker('banner')}
                    className="text-[11px] text-[#0B3D91] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="h-2.5 w-2.5" /> Upload Gambar
                  </button>
                </label>
                <input 
                  type="text" 
                  value={formBanner}
                  onChange={(e) => setFormBanner(e.target.value)}
                  className="w-full text-xs font-mono border border-gray-200 rounded p-2 focus:ring-1 focus:ring-[#0B3D91] focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-gray-50">
                <button 
                  type="button" 
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 text-xs font-medium text-gray-500 hover:bg-gray-100 rounded"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3D91] hover:bg-[#082E6E] rounded shadow-xs"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Hidden native file input for internal files upload */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleLocalFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Source Selector Modal */}
      {showSourcePicker && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-55">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-sm overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
              <h4 className="font-bold text-sm text-[#0B3D91]">Pilih Sumber Upload {showSourcePicker === 'logo' ? 'Logo' : 'Cover Banner'}</h4>
              <button 
                type="button"
                onClick={() => setShowSourcePicker(null)} 
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Silakan pilih metode pengambilan gambar yang Anda inginkan untuk {showSourcePicker === 'logo' ? 'logo sekolah' : 'banner sampul sekolah'}.
            </p>
            <div className="grid grid-cols-1 gap-3 pt-2">
              {/* Local Folder / File Selector */}
              <button
                type="button"
                onClick={() => {
                  fileInputRef.current?.click();
                }}
                className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition-all cursor-pointer"
              >
                <div className="p-2 bg-[#0B3D91]/10 text-[#0B3D91] rounded">
                  <Folder className="h-5 w-5" />
                </div>
                <div>
                  <h5 className="font-bold text-xs text-gray-900">Berkas di Internal (Folder)</h5>
                  <span className="text-[10px] text-gray-500 block mt-0.5">Pilih dari folder komputer atau handphone lokal</span>
                </div>
              </button>

              {/* Google Drive Simulator Picker */}
              <button
                type="button"
                onClick={() => {
                  const target = showSourcePicker;
                  setShowSourcePicker(null);
                  setShowGoogleDrivePicker(target);
                }}
                className="flex items-center gap-3 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-left transition-all cursor-pointer"
              >
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded">
                  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                    <path d="M19.43 12.98l-6.73-11.66c-.3-.52-.85-.82-1.45-.82H3.75c-.6 0-1.15.3-1.45.82L.15 4.96c-.3.52-.3 1.15 0 1.67L5.35 15.6c.3.52.85.82 1.45.82h10.93c.6 0 1.15-.3 1.45-.82l2.25-3.89c.3-.51.3-1.14 0-1.65-.01-.05-.01-.05-.05-.1z" fill="#FFC107" />
                    <path d="M12.98 19.43l-6.73-11.66c-.3-.52-.85-.82-1.45-.82H1.05c-.6 0-1.15.3-1.45.82L.15 4.96c-.3.52-.3 1.15 0 1.67L5.35 15.6c.3.52.85.82 1.45.82h10.93c.6 0 1.15-.3 1.45-.82l2.25-3.89c.3-.51.3-1.14 0-1.65-.01-.05-.01-.05-.05-.1z" fill="#4CAF50" />
                    <path d="M6.25 12.98l6.73-11.66c.3-.52.85-.82 1.45-.82h3.75c.6 0 1.15.3 1.45.82l2.25 3.89c.3.52.3 1.15 0 1.67L15.35 15.6c-.3.52-.85.82-1.45.82H2.97c-.6 0-1.15-.3-1.45-.82l-2.25-3.89c-.3-.51-.3-1.14 0-1.65.01-.05.01-.05.05-.1z" fill="#2196F3" />
                  </svg>
                </div>
                <div>
                  <h5 className="font-bold text-xs text-gray-900">Google Drive</h5>
                  <span className="text-[10px] text-gray-500 block mt-0.5">Ambil gambar langsung dari cloud Google Drive Anda</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Picker Modal */}
      {showGoogleDrivePicker && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-55">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-150 text-slate-800 flex flex-col h-[500px]">
            {/* Modal Header */}
            <div className="bg-slate-100 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M19.43 12.98l-6.73-11.66c-.3-.52-.85-.82-1.45-.82H3.75c-.6 0-1.15.3-1.45.82L.15 4.96c-.3.52-.3 1.15 0 1.67L5.35 15.6c.3.52.85.82 1.45.82h10.93c.6 0 1.15-.3 1.45-.82l2.25-3.89c.3-.51.3-1.14 0-1.65-.01-.05-.01-.05-.05-.1z" fill="#FFC107" />
                  <path d="M12.98 19.43l-6.73-11.66c-.3-.52-.85-.82-1.45-.82H1.05c-.6 0-1.15.3-1.45.82L.15 4.96c-.3.52-.3 1.15 0 1.67L5.35 15.6c.3.52.85.82 1.45.82h10.93c.6 0 1.15-.3 1.45-.82l2.25-3.89c.3-.51.3-1.14 0-1.65-.01-.05-.01-.05-.05-.1z" fill="#4CAF50" />
                  <path d="M6.25 12.98l6.73-11.66c.3-.52.85-.82 1.45-.82h3.75c.6 0 1.15.3 1.45.82l2.25 3.89c.3.52.3 1.15 0 1.67L15.35 15.6c-.3.52-.85.82-1.45.82H2.97c-.6 0-1.15-.3-1.45-.82l-2.25-3.89c-.3-.51-.3-1.14 0-1.65.01-.05.01-.05.05-.1z" fill="#2196F3" />
                </svg>
                <div>
                  <h3 className="font-bold text-sm text-gray-800">Pilih berkas dari Google Drive</h3>
                  <span className="text-[10px] text-gray-500 font-mono">Penyimpanan Terpadu • SMART CENDEKIA</span>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setShowGoogleDrivePicker(null);
                  setSelectedDriveFileId(null);
                }} 
                className="text-gray-400 hover:text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            {/* Navigation Tabs and Search */}
            <div className="px-6 py-3 border-b border-gray-150 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setDriveActiveTab('my-drive')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                    driveActiveTab === 'my-drive' ? 'bg-[#0B3D91] text-white' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Drive Saya
                </button>
                <button
                  type="button"
                  onClick={() => setDriveActiveTab('shared')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                    driveActiveTab === 'shared' ? 'bg-[#0B3D91] text-white' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Dibagikan dengan saya
                </button>
                <button
                  type="button"
                  onClick={() => setDriveActiveTab('recent')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                    driveActiveTab === 'recent' ? 'bg-[#0B3D91] text-white' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Terbaru
                </button>
              </div>

              {/* Search input inside Google Drive */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari gambar di Drive..."
                  value={driveSearchQuery}
                  onChange={(e) => setDriveSearchQuery(e.target.value)}
                  className="w-full sm:w-56 text-xs pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0B3D91]"
                />
                <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            {/* File List Grid */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {googleDriveFiles
                  .filter(file => file.type === showGoogleDrivePicker)
                  .filter(file => driveActiveTab === 'my-drive' || file.category === driveActiveTab)
                  .filter(file => file.name.toLowerCase().includes(driveSearchQuery.toLowerCase()))
                  .map(file => (
                    <div
                      key={file.id}
                      onClick={() => setSelectedDriveFileId(file.id)}
                      className={`border rounded-xl p-3 bg-white cursor-pointer transition-all hover:shadow-md flex flex-col justify-between h-40 ${
                        selectedDriveFileId === file.id
                          ? "border-[#0B3D91] ring-2 ring-[#0B3D91]/10 bg-blue-50/20"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      {/* Image Preview Container */}
                      <div className="h-20 w-full rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center relative">
                        <img 
                          src={file.url} 
                          alt={file.name} 
                          className="h-full w-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-1 right-1 p-1 bg-white/90 rounded-full shadow-xs">
                          {/* File logo symbol */}
                          <svg className="h-3 w-3 text-blue-500 fill-current" viewBox="0 0 24 24">
                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14l-2-2 4-4 1.4 1.4-5.4 5.4zm6-6h-4V9h4v2z"/>
                          </svg>
                        </div>
                      </div>

                      {/* File Info */}
                      <div className="mt-2 text-left">
                        <p className="text-[11px] font-bold text-gray-900 truncate leading-tight" title={file.name}>
                          {file.name}
                        </p>
                        <div className="flex justify-between items-center text-[9px] text-gray-400 font-mono mt-1">
                          <span>{file.size}</span>
                          <span>{file.updated}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
              {googleDriveFiles
                .filter(file => file.type === showGoogleDrivePicker)
                .filter(file => driveActiveTab === 'my-drive' || file.category === driveActiveTab)
                .filter(file => file.name.toLowerCase().includes(driveSearchQuery.toLowerCase()))
                .length === 0 && (
                  <div className="py-12 text-center text-xs text-gray-400">
                    Tidak ada berkas yang sesuai dalam kategori ini.
                  </div>
                )}
            </div>

            {/* Footer and confirm button */}
            <div className="bg-slate-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
              <span className="text-[10px] text-gray-400 font-mono">
                {selectedDriveFileId ? "1 berkas dipilih" : "Pilih berkas gambar untuk disematkan"}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowGoogleDrivePicker(null);
                    setSelectedDriveFileId(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-200 rounded cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={!selectedDriveFileId}
                  onClick={() => {
                    const file = googleDriveFiles.find(f => f.id === selectedDriveFileId);
                    if (file) {
                      if (showGoogleDrivePicker === 'logo') {
                        setFormLogo(file.url);
                      } else if (showGoogleDrivePicker === 'banner') {
                        setFormBanner(file.url);
                      }
                    }
                    setShowGoogleDrivePicker(null);
                    setSelectedDriveFileId(null);
                  }}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#0B3D91] hover:bg-opacity-95 rounded-lg disabled:opacity-40 transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  Pilih Berkas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
