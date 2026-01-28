"use client";

import { useState } from "react";
import ResultPanel, { ResultData } from "@/components/ResultPanel";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState("");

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
    <main className="min-h-screen bg-white text-slate-900 p-6 md:p-12 font-sans">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            🔍 Cek Sumber & Konteks
          </h1>
          <p className="text-slate-500">
            Tempel teks atau link berita untuk melihat indikator risiko dan sumber terkait.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white border rounded-xl shadow-sm p-4">
          <textarea
            className="w-full h-32 p-3 text-slate-700 placeholder-slate-400 bg-slate-50 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
            placeholder="Contoh: 'VIRAL! Pemerintah akan membagikan bantuan 5 juta rupiah bagi pemilik KTP...'"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <div className="mt-3 flex justify-end">
            <button
              onClick={handleCheck}
              disabled={loading || !inputText}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? "Menganalisis..." : "Cek Sekarang"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            ⚠️ {error}
          </div>
        )}

        {/* Result Panel */}
        {result && <ResultPanel data={result} />}
      </div>
    </main>
  );
}