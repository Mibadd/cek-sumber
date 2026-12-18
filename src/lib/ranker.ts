import { WHITELIST, TRUST_WEIGHT } from "@/lib/config";
import type { SearchResult } from "@/lib/retriever/types";

export type CategorizedSource = SearchResult & {
    category: "factcheck" | "government" | "news" | "graylist" | "other";
    domain: string;
    relevanceScore: number;
};

// Helper untuk ekstrak domain bersih (misal: "m.detik.com" -> "detik.com")
function getDomain(urlStr: string): string {
    try {
        const hostname = new URL(urlStr).hostname.toLowerCase();
        return hostname.replace(/^www\./, "");
    } catch {
        return "";
    }
}

// Cek apakah domain cocok dengan daftar whitelist
function matchDomain(domain: string, list: string[]): boolean {
    return list.some((item) => domain === item || domain.endsWith(`.${item}`));
}

export function rankAndFilter(
    claim: string,
    results: SearchResult[],
    max: number = 5
): CategorizedSource[] {
    const categorized = results.map((res): CategorizedSource => {
        const domain = getDomain(res.url);
        let category: CategorizedSource["category"] = "other";

        // 1. Tentukan Kategori berdasarkan Whitelist
        if (matchDomain(domain, WHITELIST.factcheck)) {
            category = "factcheck";
        } else if (matchDomain(domain, WHITELIST.government)) {
            category = "government";
        } else if (matchDomain(domain, WHITELIST.news)) {
            category = "news";
        } else if (matchDomain(domain, WHITELIST.graylist)) {
            category = "graylist";
        }

        // 2. Hitung Skor Relevansi (Sederhana untuk MVP)
        // Base score dari kredibilitas domain
        const score = (TRUST_WEIGHT[category] || 0.1) * 100;

        // Boost jika judul mengandung kata kunci dari klaim (opsional)
        // const claimKeywords = claim.split(" ").filter(w => w.length > 4);
        // const titleLower = res.title.toLowerCase();
        // const matchCount = claimKeywords.reduce((acc, k) => acc + (titleLower.includes(k.toLowerCase()) ? 1 : 0), 0);
        // score += matchCount * 5; 

        return {
            ...res,
            domain,
            category,
            relevanceScore: Math.round(score),
        };
    });

    // 3. Urutkan: Kategori Terpercaya Dulu -> Lalu Skor Tertinggi
    categorized.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // 4. Potong sesuai limit
    return categorized.slice(0, max);
}