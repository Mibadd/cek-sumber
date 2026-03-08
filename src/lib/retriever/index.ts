import { TavilyProvider } from "./providerTavily";
import type { SearchProvider } from "./types";

// Cache instance provider
let providerInstance: SearchProvider | null = null;

export function getSearchProvider(): SearchProvider {
    if (providerInstance) return providerInstance;

    const apiKey = process.env.TAVILY_API_KEY;

    if (!apiKey) {
        throw new Error("Missing TAVILY_API_KEY in environment variables.");
    }

    providerInstance = new TavilyProvider(apiKey);

    return providerInstance;
}

export * from "./types";