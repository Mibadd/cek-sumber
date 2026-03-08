import { normalizeText } from "@/lib/sanitize";

const ASSERTIVE = [
    "adalah", "menyebabkan", "terbukti", "dipastikan", "wajib", "dilarang",
    "mengandung", "meninggal", "ditangkap", "resmi", "pemerintah"
];

export function extractClaimFromText(raw: string): string {
    const text = normalizeText(raw);

    // Pisahkan teks menjadi kalimat
    const sentences = text
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

    // Beri skor berdasarkan kata kunci assertive
    const scored = sentences.map((s) => {
        const lower = s.toLowerCase();
        const hit = ASSERTIVE.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
        const lenPenalty = Math.max(0, (s.length - 220) / 220);
        return { s, score: hit - lenPenalty };
    });

    scored.sort((a, b) => b.score - a.score);

    // Ambil 1–2 kalimat dengan skor tertinggi
    const top = scored.slice(0, 2).map((x) => x.s);
    const claim = top.join(" ");

    return claim.length > 0 ? claim : text.slice(0, 240);
}