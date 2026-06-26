import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Sparkles, X, Bot, User, Loader2 } from "lucide-react";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface AiAssistantChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiAssistantChat({ isOpen, onClose }: AiAssistantChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Halo! Saya Asisten Pintar SMART CENDEKIA. Ada yang bisa saya bantu terkait berkas kesiswaan, laporan keuangan BOS, Program PIP dhuafa, atau menyusun draf dokumen resmi Sekolah Cendekia BAZNAS?",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      if (!response.ok) throw new Error("API call failed");

      const data = await response.json();
      setMessages((prev) => [...prev, { sender: "ai", text: data.reply }]);
    } catch (err) {
      console.error(err);
      // Fallback response simulation
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: `[Simulasi Balasan AI] Terkait pertanyaan Anda "${text}", berdasarkan data Sekolah Cendekia BAZNAS:
- Jumlah siswa aktif saat ini adalah 210 siswa yatim dhuafa yang tersebar dari kelas VII-A hingga IX-B.
- Dana BOS Semester I telah direalisasikan sebesar Rp 76.800.000 untuk pengadaan logistik asrama dan ATK.
Adakah berkas spesifik yang ingin drafkan?`,
          },
        ]);
      }, 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const samplePrompts = [
    "Berapa jumlah siswa aktif di DAPODIK?",
    "Bantu draf surat pengajuan dana asrama",
    "Bagaimana sisa realisasi dana BOS?",
    "Carikan berkas proposal Tahfidz Camp",
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col justify-between animate-in slide-in-from-right duration-250 text-white font-sans">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#0B3D91] rounded-lg">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-tight flex items-center gap-1">
              Asisten Pintar AI <Sparkles className="h-3 w-3 text-yellow-400 fill-yellow-400" />
            </h3>
            <span className="text-[10px] text-slate-400 block font-mono">CONNECTED • GEMINI 2.5 FLASH</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-full transition-all">
          <X className="h-5 w-5 text-slate-400" />
        </button>
      </div>

      {/* Suggestion Chips */}
      {messages.length === 1 && (
        <div className="px-4 pt-4 shrink-0 space-y-1.5">
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">Rekomendasi Pertanyaan:</p>
          <div className="flex flex-wrap gap-1.5">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                className="text-left text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/50 rounded-lg px-2.5 py-1.5 transition-all"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((m, idx) => {
          const isAi = m.sender === "ai";
          return (
            <div key={idx} className={`flex gap-3 max-w-[85%] ${isAi ? "self-start" : "ml-auto flex-row-reverse"}`}>
              <div className={`p-1.5 h-7 w-7 rounded-full shrink-0 flex items-center justify-center ${
                isAi ? "bg-[#0B3D91] text-white" : "bg-emerald-600 text-white"
              }`}>
                {isAi ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
              </div>
              <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                isAi ? "bg-slate-800 text-slate-100 border border-slate-800" : "bg-emerald-600 text-white"
              }`}>
                {m.text}
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 max-w-[85%] self-start items-center">
            <div className="p-1.5 h-7 w-7 rounded-full bg-[#0B3D91] text-white flex items-center justify-center shrink-0">
              <Bot className="h-4 w-4" />
            </div>
            <div className="bg-slate-800 p-3 rounded-xl text-xs text-slate-400 flex items-center gap-1.5 font-mono">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B3D91]" />
              <span>AI sedang berpikir...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Tanyakan statistik, draf surat..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputVal)}
            className="flex-1 text-xs bg-slate-800 border border-slate-700 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-[#0B3D91] text-slate-100 placeholder-slate-500"
          />
          <button
            onClick={() => handleSendMessage(inputVal)}
            disabled={isLoading || !inputVal.trim()}
            className="p-2.5 bg-[#0B3D91] hover:bg-opacity-90 disabled:opacity-50 text-white rounded-lg transition-all"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
