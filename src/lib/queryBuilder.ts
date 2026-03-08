export function buildQuery(claim: string): string {
    // Bersihkan karakter non-alfanumerik
    const cleaned = claim
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

    // Batasi panjang query
    return cleaned.length > 180 ? cleaned.slice(0, 180) : cleaned;
}