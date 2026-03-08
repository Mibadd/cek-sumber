import { WHITELIST, TRUST_WEIGHT } from "@/lib/config";
import type { SearchResult } from "@/lib/retriever/types";

export type CategorizedSource = SearchResult & {
    category: "factcheck" | "government" | "news" | "graylist" | "other";
    domain: string;
    relevanceScore: number;
};

// Ekstrak domain dari URL
function getDomain(urlStr: string): string {
    try {
        const hostname = new URL(urlStr).hostname.toLowerCase();
        return hostname.replace(/^www\./, "");
    } catch {
        return "";
    }
}

// Cek apakah domain termasuk dalam daftar tertentu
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

        // Tentukan kategori berdasarkan whitelist
        if (matchDomain(domain, WHITELIST.factcheck)) {
            category = "factcheck";
        } else if (matchDomain(domain, WHITELIST.government)) {
            category = "government";
        } else if (matchDomain(domain, WHITELIST.news)) {
            category = "news";
        } else if (matchDomain(domain, WHITELIST.graylist)) {
            category = "graylist";
        }

        // Hitung skor berdasarkan kredibilitas domain
        const score = (TRUST_WEIGHT[category] || 0.1) * 100;

        return {
            ...res,
            domain,
            category,
            relevanceScore: Math.round(score),
        };
    });

    // Urutkan berdasarkan skor
    categorized.sort((a, b) => b.relevanceScore - a.relevanceScore);

    return categorized.slice(0, max);
}