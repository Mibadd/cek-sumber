"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, ShieldAlert, Sparkles, History, Trash2 } from "lucide-react";
import ResultPanel, { ResultData } from "@/components/ResultPanel";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState("");

  // --- 1. STATE UNTUK HISTORY ---
  const [history, setHistory] = useState<string[]>([]);

  // --- 2. LOAD HISTORY DARI LOCAL STORAGE SAAT MOUNT ---
  useEffect(() => {
    const saved = localStorage.getItem("searchHistory");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Gagal load history", e);
      }
    }
  }, []);

  // --- 3. FUNGSI SIMPAN & HAPUS ---
  const saveToHistory = (text: string) => {
    // Filter duplikat, ambil 5 terakhir
    const newHistory = [text, ...history.filter((h) => h !== text)].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem("searchHistory", JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("searchHistory");
  };

  const handleCheck = async () => {
    if (!inputText.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: inputText }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Terjadi kesalahan saat memproses");
      }

      setResult(data as ResultData);

      // --- 4. SIMPAN KE HISTORY JIKA SUKSES ---
      saveToHistory(inputText);

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan yang tidak diketahui");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    // PERBAIKAN: bg-linear diganti bg-gradient agar warna latar muncul
    <main className="min-h-screen bg-linear-to-br from-slate-50 via-white to-blue-50 text-slate-900 p-6 md:p-12 font-sans relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="max-w-3xl mx-auto space-y-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-3"
        >
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border mb-2">
            <ShieldAlert className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-blue-700 to-indigo-600">
            Cek Sumber & Konteks
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
            Verifikasi informasi viral dengan cepat. Tempel teks atau link untuk analisa risiko berbasis data.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="bg-white/80 backdrop-blur-lg border border-white/50 rounded-2xl shadow-xl shadow-slate-200/50 p-6"
        >
          <div className="relative">
            <textarea
              className="w-full h-40 p-4 text-slate-700 text-lg placeholder-slate-400 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none resize-none transition-all duration-300"
              placeholder="Contoh: 'VIRAL! Pemerintah akan membagikan bantuan 5 juta rupiah bagi pemilik KTP...'"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <div className="absolute bottom-4 right-4 text-xs text-slate-400 font-medium">
              {inputText.length} karakter
            </div>
          </div>

          <div className="mt-4 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Sparkles className="w-4 h-4 text-yellow-500" />
              <span>AI-Powered Analysis</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCheck}
              disabled={loading || !inputText}
              className="w-full md:w-auto bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Menganalisis...</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>Cek Fakta</span>
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* --- 5. TAMPILAN UI HISTORY --- */}
        {/* Hanya muncul jika ada history DAN belum ada hasil pencarian */}
        <AnimatePresence>
          {history.length > 0 && !result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between px-2">
                <h3 className="text-sm font-semibold text-slate-500 flex items-center gap-2">
                  <History className="w-4 h-4" />
                  Pencarian Terakhir
                </h3>
                <button
                  onClick={clearHistory}
                  className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 hover:underline transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Hapus Semua
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {history.map((text, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02, backgroundColor: "#f1f5f9" }}
                    onClick={() => setInputText(text)}
                    className="text-left bg-white/60 backdrop-blur-sm border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 px-4 py-2 rounded-xl transition-all duration-200 shadow-sm text-sm max-w-full"
                  >
                    <span className="truncate block max-w-62.5">
                      {text}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 flex items-center gap-2"
            >
              <ShieldAlert className="w-5 h-5" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <ResultPanel data={result} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}