// src/lib/sanitize.ts

export function normalizeText(text: string): string {
    return text
        .trim()
        .replace(/\s+/g, " ") // Hapus spasi ganda
        .replace(/[\u2018\u2019]/g, "'") // Normalisasi tanda kutip
        .replace(/[\u201C\u201D]/g, '"');
}

export function isProbablyUrl(text: string): boolean {
    // Regex sederhana untuk deteksi URL
    return /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(text);
}