import { isProbablyUrl, normalizeText } from "@/lib/sanitize";
import { extractClaimFromText } from "@/lib/claimExtractor";
import { buildQuery } from "@/lib/queryBuilder";
import { getSearchProvider } from "@/lib/retriever";
import { rankAndFilter } from "@/lib/ranker";
import { scoreRisk } from "@/lib/riskScorer";
import { MAX_RESULTS } from "@/lib/config";

export async function runCheck(inputRaw: string) {
    const input = normalizeText(inputRaw);
    const inputType = isProbablyUrl(input) ? "url" : "text";

    // klaim (MVP)
    const claim = inputType === "text" ? extractClaimFromText(input) : input;

    // query
    const query = buildQuery(claim);

    // search
    const provider = getSearchProvider();
    const rawResults = await provider.search(query, MAX_RESULTS);

    // rank & pick
    const sources = rankAndFilter(claim, rawResults, 5);

    // risk
    const risk = scoreRisk(inputType === "text" ? input : claim, sources);

    const tips = [
        "Cek tanggal & konteks (banyak hoaks adalah berita lama yang diviralkan ulang).",
        "Cari klarifikasi dari instansi resmi (jika menyangkut kesehatan/keamanan).",
        "Bandingkan minimal 2 sumber kredibel sebelum menyebarkan."
    ];

    return { inputType, claim, risk, sources, tips };
}
