import { useState, useEffect } from "react";
import type { ResultData } from "@/types/result";

const LOADING_STEPS = [
    "Mencari sumber pembanding…",
    "Memilah sumber yang bisa dipercaya…",
    "Membandingkan klaim dengan sumber…",
    "Sedikit lagi…",
];

const HISTORY_KEY = "searchHistory";

export function useCheckFact() {
    const [loading, setLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const [result, setResult] = useState<ResultData | null>(null);
    const [error, setError] = useState("");
    const [history, setHistory] = useState<string[]>([]);

    // Muat riwayat. Data rusak atau penyimpanan yang diblokir tidak boleh merusak halaman.
    useEffect(() => {
        try {
            const saved: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
            if (Array.isArray(saved)) setHistory(saved.filter((h): h is string => typeof h === "string"));
        } catch {
            // Riwayat hanya pelengkap: biarkan kosong
        }
    }, []);

    // Tahapan berganti berdasarkan waktu, bukan progres dari server
    useEffect(() => {
        if (!loading) return;
        const interval = setInterval(() => {
            setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1));
        }, 2000);
        return () => clearInterval(interval);
    }, [loading]);

    const saveToHistory = (text: string) => {
        const newHistory = [text, ...history.filter((h) => h !== text)].slice(0, 5);
        setHistory(newHistory);
        try {
            localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
        } catch {
            // Penyimpanan penuh atau diblokir
        }
    };

    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem(HISTORY_KEY);
    };

    const reset = () => {
        setResult(null);
        setError("");
    };

    const checkFact = async (inputText: string) => {
        if (!inputText.trim()) return;
        setLoadingStep(0);
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const res = await fetch("/api/check", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ input: inputText }),
            });
            if (!res.ok) {
                // Pesan teknis dari server tidak berguna bagi pengguna
                setError(
                    res.status === 429
                        ? "Terlalu banyak pengecekan. Tunggu 1 menit, lalu coba lagi."
                        : "Pengecekan gagal. Coba lagi sebentar lagi."
                );
                return;
            }

            setResult(await res.json());
            saveToHistory(inputText);
        } catch {
            setError("Tidak bisa terhubung. Periksa koneksi internetmu, lalu coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        loadingStep,
        loadingSteps: LOADING_STEPS,
        result,
        error,
        history,
        checkFact,
        clearHistory,
        reset
    };
}
