import sensationalWords from "@/config/sensationalWords.json";
import { DOMAIN_CATALOG, TRUST_WEIGHT } from "@/lib/domainCatalog";

export const WHITELIST = DOMAIN_CATALOG;
export { TRUST_WEIGHT };

// Kata sensasional untuk analisis teks
export const SENSATIONAL = (sensationalWords as string[]).map((s) =>
  s.toUpperCase()
);

// Jumlah maksimal hasil pencarian yang diambil
export const MAX_RESULTS = Number(process.env.MAX_RESULTS ?? 8);
