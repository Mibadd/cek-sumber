import { isProbablyUrl, normalizeText } from "@/lib/sanitize";
import { extractClaimFromText } from "@/lib/claimExtractor";
import { buildQuery } from "@/lib/queryBuilder";
import { getSearchProvider } from "@/lib/retriever";
import { rankAndFilter } from "@/lib/ranker";
// PERBAIKAN 1: Import fungsi baru 'calculateRiskScore', bukan 'scoreRisk'
import { calculateRiskScore } from "@/lib/riskScorer";
import { MAX_RESULTS } from "@/lib/config";

export async function runCheck(inputRaw: string) {
    const input = normalizeText(inputRaw);
    const inputType = isProbablyUrl(input) ? "url" : "text";

    // 1. Ekstraksi Klaim (MVP)
    const claim = inputType === "text" ? extractClaimFromText(input) : input;

    // 2. Buat Query Pencarian
    const query = buildQuery(claim);

    // 3. Cari di Internet (Tavily/Google)
    const provider = getSearchProvider();
    const rawResults = await provider.search(query, MAX_RESULTS);

    // 4. Ranking & Filter Hasil
    const sources = rankAndFilter(claim, rawResults, 5);

    // 5. Hitung Risiko (PERBAIKAN UTAMA DI SINI)
    // Tentukan teks mana yang dianalisis (Input asli atau klaim)
    const textToAnalyze = inputType === "text" ? input : claim;

    // Panggil fungsi 'calculateRiskScore' dengan 3 parameter yang benar
    const risk = calculateRiskScore(
        textToAnalyze,       // Parameter 1: Teks untuk analisis sentimen
        sources.length > 0,  // Parameter 2: Apakah ada sumber ditemukan? (boolean)
        sources.length       // Parameter 3: Jumlah sumber (untuk logika "sedikit vs banyak")
    );

    // 6. Generate Tips
    const tips = [
        "Cek tanggal & konteks (banyak hoaks adalah berita lama yang diviralkan ulang).",
        "Cari klarifikasi dari instansi resmi (jika menyangkut kesehatan/keamanan).",
        "Bandingkan minimal 2 sumber kredibel sebelum menyebarkan."
    ];

    return { inputType, claim, risk, sources, tips };
}