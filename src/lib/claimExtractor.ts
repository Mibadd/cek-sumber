import { normalizeText } from "@/lib/sanitize";

const ASSERTIVE = [
    "adalah", "menyebabkan", "terbukti", "dipastikan", "wajib", "dilarang",
    "mengandung", "meninggal", "ditangkap", "resmi", "pemerintah"
];

export function extractClaimFromText(raw: string): string {
    const text = normalizeText(raw);

    // Pecah kalimat sederhana
    const sentences = text
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

    // Skor kalimat yang “assertive”
    const scored = sentences.map((s) => {
        const lower = s.toLowerCase();
        const hit = ASSERTIVE.reduce((acc, w) => acc + (lower.includes(w) ? 1 : 0), 0);
        const lenPenalty = Math.max(0, (s.length - 220) / 220); // penalti kalau kepanjangan
        return { s, score: hit - lenPenalty };
    });

    scored.sort((a, b) => b.score - a.score);

    // Ambil top 1-2 kalimat
    const top = scored.slice(0, 2).map((x) => x.s);
    const claim = top.join(" ");

    return claim.length > 0 ? claim : text.slice(0, 240);
}
