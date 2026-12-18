import { TavilyProvider } from "./providerTavily";
import type { SearchProvider } from "./types";

// Cache provider instance biar nggak inisialisasi ulang terus
let providerInstance: SearchProvider | null = null;

export function getSearchProvider(): SearchProvider {
    if (providerInstance) return providerInstance;

    const apiKey = process.env.TAVILY_API_KEY;

    if (!apiKey) {
        throw new Error("Missing TAVILY_API_KEY in environment variables.");
    }

    // Kamu bisa tambah logika 'switch' di sini jika punya provider lain
    providerInstance = new TavilyProvider(apiKey);

    return providerInstance;
}

export * from "./types";