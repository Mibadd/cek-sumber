import domainWhitelist from "@/config/domainWhitelist.json";
import sensationalWords from "@/config/sensationalWords.json";

// Daftar domain yang dipercaya untuk klasifikasi sumber
export const WHITELIST = domainWhitelist as {
    factcheck: string[];
    government: string[];
    news: string[];
    graylist: string[];
};

// Kata sensasional untuk analisis teks
export const SENSATIONAL = (sensationalWords as string[]).map((s) => s.toUpperCase());

// Bobot kepercayaan tiap kategori domain
export const TRUST_WEIGHT: Record<string, number> = {
    factcheck: 1.0,
    government: 0.9,
    news: 0.8,
    graylist: 0.3,
    other: 0.1,
};

// Jumlah maksimal hasil pencarian yang diambil
export const MAX_RESULTS = Number(process.env.MAX_RESULTS ?? 8);