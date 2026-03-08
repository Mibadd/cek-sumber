// Struktur dasar hasil pencarian dari provider
export type SearchResult = {
    title: string;
    url: string;
    snippet: string;
};

// Kontrak untuk provider pencarian (misal: Tavily, Bing, dll)
export interface SearchProvider {
    search(query: string, maxResults: number): Promise<SearchResult[]>;
}