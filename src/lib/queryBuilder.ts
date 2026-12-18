export function buildQuery(claim: string): string {
    // versi MVP: bersihin dan keep kata penting
    const cleaned = claim
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .replace(/\s+/g, " ")
        .trim();

    // batasi panjang query agar search API stabil
    return cleaned.length > 180 ? cleaned.slice(0, 180) : cleaned;
}
