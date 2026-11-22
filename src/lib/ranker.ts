import { classifyDomain, extractUrlParts } from "@/lib/domainCatalog";
import type { SearchResult } from "@/lib/retriever/types";
import type { DomainTier } from "@/types/factCheck";

export type CategorizedSource = SearchResult & {
  category: DomainTier;
  domain: string;
  relevanceScore: number;
};

export function rankAndFilter(
  _claim: string,
  results: SearchResult[],
  max: number = 5
): CategorizedSource[] {
  const categorized = results.map((res): CategorizedSource => {
    const parts = extractUrlParts(res.url);
    const classified = parts
      ? classifyDomain(parts.domain, parts.pathname)
      : classifyDomain("");

    return {
      ...res,
      domain: classified.domain,
      category: classified.tier,
      relevanceScore: classified.weight,
    };
  });

  categorized.sort((a, b) => b.relevanceScore - a.relevanceScore);

  return categorized.slice(0, max);
}
