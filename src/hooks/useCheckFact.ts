import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import {
  clearHistoryStore,
  deleteHistoryEntry,
  getHistorySnapshot,
  getServerHistorySnapshot,
  saveHistoryResult,
  subscribeHistoryStore,
} from "@/lib/historyStore";
import type { HistoryEntry, ResultData } from "@/types/factCheck";

export const PIPELINE_STAGES = [
  {
    id: "extract",
    label: "Ekstraksi Inti Klaim",
    detail: "Mengidentifikasi pernyataan faktual utama dari teks atau tautan",
  },
  {
    id: "retrieve",
    label: "Penelusuran Silang Sumber",
    detail: "Mencari pembanding di kanal pemeriksa fakta, media, & instansi",
  },
  {
    id: "rank",
    label: "Pemeringkatan Kredibilitas",
    detail: "Menilai bobot domain sumber terhadap indeks redaksi terpercaya",
  },
  {
    id: "nli",
    label: "Evaluasi NLI & Skor Risiko",
    detail: "Membandingkan kesesuaian klaim terhadap bukti yang ditemukan",
  },
] as const;

const MIN_INPUT_LENGTH = 5;

function resolvePipelineStep(elapsedSeconds: number): number {
  if (elapsedSeconds < 0.7) return 0;
  if (elapsedSeconds < 2.2) return 1;
  if (elapsedSeconds < 3.6) return 2;
  return 3;
}

export function useCheckFact() {
  const [loading, setLoading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState("");

  const history = useSyncExternalStore(
    subscribeHistoryStore,
    getHistorySnapshot,
    getServerHistorySnapshot
  );

  useEffect(() => {
    if (!loading) return;

    const startedAt = Date.now();
    const timer = setInterval(() => {
      const secs = (Date.now() - startedAt) / 1000;
      setElapsedSeconds(secs);
      setActiveStepIndex(resolvePipelineStep(secs));
    }, 100);

    return () => clearInterval(timer);
  }, [loading]);

  const openCachedResult = useCallback((entry: HistoryEntry) => {
    if (!entry.result) return;
    setError("");
    setResult(entry.result);
  }, []);

  const resetResult = useCallback(() => {
    setResult(null);
    setError("");
  }, []);

  const checkFact = useCallback(async (inputText: string) => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (trimmed.length < MIN_INPUT_LENGTH) {
      setError(
        `Masukkan minimal ${MIN_INPUT_LENGTH} karakter agar klaim dapat ditelusuri dengan akurat.`
      );
      return;
    }

    setLoading(true);
    setActiveStepIndex(0);
    setElapsedSeconds(0);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Terjadi kesalahan pada server verifikasi.");
      }

      const enriched: ResultData = {
        ...data,
        checkedAt: new Date().toISOString(),
        originalInput: trimmed,
      };

      setResult(enriched);
      saveHistoryResult(trimmed, enriched);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memproses permintaan verifikasi."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    loadingText: PIPELINE_STAGES[activeStepIndex]?.label ?? "Memverifikasi...",
    activeStepIndex,
    elapsedSeconds,
    result,
    error,
    history,
    checkFact,
    clearHistory: clearHistoryStore,
    removeHistoryItem: deleteHistoryEntry,
    openCachedResult,
    resetResult,
  };
}
