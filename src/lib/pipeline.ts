import { isProbablyUrl, normalizeText } from "@/lib/sanitize";
import { extractClaimFromText } from "@/lib/claimExtractor";
import { buildQuery } from "@/lib/queryBuilder";
import { getSearchProvider } from "@/lib/retriever";
import { rankAndFilter } from "@/lib/ranker";
import { analyzeRiskWithLLM } from "@/lib/riskScorer";
import { MAX_RESULTS } from "@/lib/config";

export async function runCheck(inputRaw: string) {
    const input = normalizeText(inputRaw);
    const inputType = isProbablyUrl(input) ? "url" : "text";

    // Ekstraksi klaim utama
    const claim = inputType === "text" ? extractClaimFromText(input) : input;

    // Bangun query pencarian
    const query = buildQuery(claim);

    // Ambil hasil pencarian
    const provider = getSearchProvider();
    const rawResults = await provider.search(query, MAX_RESULTS);

    // Ranking & filter sumber
    const sources = rankAndFilter(claim, rawResults, 5);

    // Analisis risiko menggunakan LLM
    const textToAnalyze = inputType === "text" ? input : claim;
    const risk = await analyzeRiskWithLLM(textToAnalyze, sources);

    // Tips verifikasi
    const tips = [
        "Cek tanggal & konteks (banyak hoaks adalah berita lama yang diviralkan ulang).",
        "Cari klarifikasi dari instansi resmi (jika menyangkut kesehatan/keamanan).",
        "Bandingkan minimal 2 sumber kredibel sebelum menyebarkan."
    ];

    return { inputType, claim, risk, sources, tips };
}