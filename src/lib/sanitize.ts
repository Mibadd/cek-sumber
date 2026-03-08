// Normalisasi teks input
export function normalizeText(text: string): string {
    return text
        .trim()
        .replace(/\s+/g, " ")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"');
}

// Deteksi sederhana apakah input berupa URL
export function isProbablyUrl(text: string): boolean {
    return /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(text);
}