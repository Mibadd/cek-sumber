import { SENSATIONAL } from "@/lib/config";
import type { CategorizedSource } from "@/lib/ranker";

export type Risk = {
    score: number;
    level: "rendah" | "sedang" | "tinggi";
    reasons: string[];
};

function hasSensational(text: string): boolean {
    const up = text.toUpperCase();
    return SENSATIONAL.some((w) => up.includes(w));
}

function hasMoneyAsk(text: string): boolean {
    const t = text.toLowerCase();
    return /(donasi|transfer|rekening|ovo|gopay|dana|bank|bantu\s+biaya|sumbang)/.test(t);
}

function lacksContext(text: string): boolean {
    const t = text.toLowerCase();
    // heuristik: tidak ada angka/tanggal/tempat/aktor
    const hasNumber = /\d/.test(t);
    const hasPlaceHint = /(di\s+\p{L}{3,}|jakarta|bandung|surabaya|indonesia)/u.test(t);
    const hasDateHint = /(202\d|jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)/.test(t);
    return !(hasNumber || hasPlaceHint || hasDateHint);
}

export function scoreRisk(inputText: string, sources: CategorizedSource[]): Risk {
    let score = 0;
    const reasons: string[] = [];

    if (hasSensational(inputText)) {
        score += 15;
        reasons.push("Bahasa sensasional/ajakan sebar terdeteksi");
    }

    if (hasMoneyAsk(inputText)) {
        score += 25;
        reasons.push("Ada indikasi ajakan transfer/donasi/klik");
    }

    if (lacksContext(inputText)) {
        score += 10;
        reasons.push("Konteks (tanggal/tempat) kurang jelas");
    }

    const hasFactcheck = sources.some((s) => s.category === "factcheck");

    if (!hasFactcheck) {
        score += 15;
        reasons.push("Belum ditemukan rujukan fact-check relevan pada hasil teratas");
    }

    const grayDominant = sources.length > 0 && sources.filter((s) => s.category === "graylist" || s.category === "other").length / sources.length > 0.6;
    if (grayDominant) {
        score += 10;
        reasons.push("Hasil teratas didominasi sumber non-whitelist/kurang jelas");
    }

    score = Math.min(100, score);

    const level: Risk["level"] = score >= 60 ? "tinggi" : score >= 30 ? "sedang" : "rendah";
    if (reasons.length === 0) reasons.push("Tidak ada indikator risiko kuat terdeteksi (tetap verifikasi sumber).");

    return { score, level, reasons };
}
