"use client";

import { useState, useRef } from "react"; // Tambah useRef
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, Sparkles, ArrowRight, ShieldAlert, Camera } from "lucide-react"; // Tambah Icon
import Header from "@/components/Header";
import HistoryList from "@/components/HistoryList";
import ResultPanel from "@/components/ResultPanel";
import { useCheckFact } from "@/hooks/useCheckFact";
import { useOCR } from "@/hooks/useOCR"; // Import Hook Baru

export default function Home() {
  const [inputText, setInputText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null); // Ref untuk input file

  const { loading, loadingText, result, error, history, checkFact, clearHistory } = useCheckFact();
  const { scanImage, isScanning, scanError } = useOCR(); // Pakai Hook OCR

  // Fungsi saat gambar dipilih
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await scanImage(file);
    if (text) {
      setInputText(text); // Masukkan teks hasil scan ke kotak input
    }

    // Reset input file biar bisa pilih file yang sama lagi kalau mau
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 via-white to-blue-50 text-slate-900 p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="max-w-3xl mx-auto space-y-8 relative z-10">

        <Header />

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="bg-white/80 backdrop-blur-lg border border-white/50 rounded-2xl shadow-xl shadow-slate-200/50 p-6"
        >
          <div className="relative">
            <textarea
              className="w-full h-40 p-4 text-slate-700 text-lg placeholder-slate-400 bg-slate-50/50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:outline-none resize-none transition-all duration-300"
              placeholder={isScanning ? "Sedang membaca teks dari gambar..." : "Tempel teks berita atau upload screenshot..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={loading || isScanning}
            />

            {/* Input File Tersembunyi */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Tombol Upload Gambar (Pojok Kanan Bawah Textarea) */}
            <div className="absolute bottom-4 right-4 flex gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning || loading}
                className="flex items-center gap-2 text-xs font-semibold bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm disabled:opacity-50"
              >
                {isScanning ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                {isScanning ? "Scanning..." : "Scan Gambar"}
              </button>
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
              onClick={() => checkFact(inputText)}
              disabled={loading || !inputText || isScanning}
              className="w-full md:w-auto bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="flex items-center gap-2 min-w-35">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={loadingText}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      transition={{ duration: 0.2 }}
                      className="inline-block w-40 text-left text-sm"
                    >
                      {loadingText}
                    </motion.span>
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  <span>Cek Fakta</span>
                  <ArrowRight className="w-4 h-4 opacity-70" />
                </>
              )}
            </motion.button>
          </div>

          {/* Error Message khusus OCR */}
          {scanError && (
            <div className="mt-2 text-xs text-red-500 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> {scanError}
            </div>
          )}

        </motion.div>

        {!result && (
          <HistoryList
            items={history}
            onSelect={setInputText}
            onClear={clearHistory}
          />
        )}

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

        <div className="mt-16 text-center text-slate-400 text-sm pb-8">
          &copy; {new Date().getFullYear()} CekDulu • Dibangun dengan ❤️ oleh Tim CekDulu
        </div>
      </div>
    </main>
  );
}