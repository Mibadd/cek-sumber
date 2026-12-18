import type { SearchProvider, SearchResult } from "./types";

export class TavilyProvider implements SearchProvider {
    constructor(private apiKey: string) { }

    async search(query: string, maxResults: number): Promise<SearchResult[]> {
        const res = await fetch("https://api.tavily.com/search", {
            method: "POST",
            signal: AbortSignal.timeout(15_000),
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.apiKey}`,
            },
            body: JSON.stringify({
                query,
                max_results: maxResults,
                // include_answer: false,  // kita cuma butuh hasil web, bukan jawaban AI
                // search_depth: "basic"   // opsional
            }),
        });

        if (!res.ok) {
            const t = await res.text().catch(() => "");
            throw new Error(`Tavily error ${res.status}: ${t}`);
        }

        const data = await res.json();
        const results = Array.isArray(data?.results) ? data.results : [];

        type TavilyResult = {
            title: unknown;
            url: unknown;
            content?: unknown;
            snippet?: unknown;
        };

        return (results as TavilyResult[])
            .filter((r) => r?.url && r?.title)
            .map(
                (r): SearchResult => ({
                    title: String(r.title),
                    url: String(r.url),
                    snippet: String(r.content ?? r.snippet ?? ""),
                })
            );
    }
}
