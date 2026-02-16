import { useState, useEffect } from "react";
import { ResultData } from "@/components/ResultPanel";

const LOADING_STEPS = [
    "Menghubungkan ke server...",
    "🕵️‍♂️ Menelusuri jejak digital...",
    "📖 Membaca & memahami konteks...",
    "🧠 Menganalisis sentimen bahasa...",
    "📊 Mengkalkulasi skor risiko...",
    "✨ Menyusun laporan akhir..."
];

export function useCheckFact() {
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState(LOADING_STEPS[0]);
    const [result, setResult] = useState<ResultData | null>(null);
    const [error, setError] = useState("");
    const [history, setHistory] = useState<string[]>([]);

    // Load History on Mount
    useEffect(() => {
        const saved = localStorage.getItem("searchHistory");
        if (saved) setHistory(JSON.parse(saved));
    }, []);

    // Loading Animation Logic
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (loading) {
            let step = 0;
            setLoadingText(LOADING_STEPS[0]);
            interval = setInterval(() => {
                step = (step + 1) % LOADING_STEPS.length;
                setLoadingText(LOADING_STEPS[step]);
            }, 800);
        }
        return () => clearInterval(interval);
    }, [loading]);

    const saveToHistory = (text: string) => {
        const newHistory = [text, ...history.filter((h) => h !== text)].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem("searchHistory", JSON.stringify(newHistory));
    };

    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem("searchHistory");
    };

    const checkFact = async (inputText: string) => {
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
            if (!res.ok) throw new Error(data.error || "Terjadi kesalahan server");

            setResult(data);
            saveToHistory(inputText);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("Gagal memproses permintaan");
            }
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        loadingText,
        result,
        error,
        history,
        checkFact,
        clearHistory
    };
}