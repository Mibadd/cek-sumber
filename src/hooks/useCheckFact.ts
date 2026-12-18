import { useState, useEffect } from "react";
import { useHistory } from "@/hooks/useHistory";
import type { ResultData } from "@/types/result";

const LOADING_STEPS = [
    "Mencari sumber pembanding…",
    "Memilah sumber yang bisa dipercaya…",
    "Membandingkan klaim dengan sumber…",
    "Sedikit lagi…",
];

export function useCheckFact() {
    const [loading, setLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);
    const [result, setResult] = useState<ResultData | null>(null);
    const [error, setError] = useState("");
    const { history, addToHistory, clearHistory } = useHistory();

    // Tahapan berganti berdasarkan waktu, bukan progres dari server
    useEffect(() => {
        if (!loading) return;
        const interval = setInterval(() => {
            setLoadingStep((step) => Math.min(step + 1, LOADING_STEPS.length - 1));
        }, 2000);
        return () => clearInterval(interval);
    }, [loading]);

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
            addToHistory(inputText);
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
