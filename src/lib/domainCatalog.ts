import domainWhitelist from "@/config/domainWhitelist.json";
import type { DomainPrecheck, DomainTier } from "@/types/factCheck";

export interface DomainCatalogMap {
  factcheck: string[];
  government: string[];
  news: string[];
  graylist: string[];
}

export const DOMAIN_CATALOG = domainWhitelist as DomainCatalogMap;

export const TRUST_WEIGHT: Record<DomainTier, number> = {
  factcheck: 1.0,
  government: 0.9,
  news: 0.8,
  graylist: 0.3,
  other: 0.1,
};

export const DOMAIN_TIER_META: Record<
  DomainTier,
  {
    label: string;
    shortLabel: string;
    weight: number;
    description: string;
  }
> = {
  factcheck: {
    label: "Pemeriksa Fakta",
    shortLabel: "Cek Fakta",
    weight: Math.round(TRUST_WEIGHT.factcheck * 100),
    description: "Lembaga dan kanal khusus verifikasi fakta terakreditasi.",
  },
  government: {
    label: "Instansi Resmi",
    shortLabel: "Pemerintah",
    weight: Math.round(TRUST_WEIGHT.government * 100),
    description: "Portal resmi kementerian, lembaga negara, dan otoritas publik.",
  },
  news: {
    label: "Media Arus Utama",
    shortLabel: "Media",
    weight: Math.round(TRUST_WEIGHT.news * 100),
    description: "Redaksi berita nasional dan internasional berbadan pers.",
  },
  graylist: {
    label: "Daftar Pantauan",
    shortLabel: "Pantauan",
    weight: Math.round(TRUST_WEIGHT.graylist * 100),
    description: "Media sosial atau blog publik yang memerlukan verifikasi tambahan.",
  },
  other: {
    label: "Sumber Umum",
    shortLabel: "Umum",
    weight: Math.round(TRUST_WEIGHT.other * 100),
    description: "Domain di luar indeks prioritas redaksi.",
  },
};

export const TOTAL_INDEXED_DOMAINS =
  DOMAIN_CATALOG.factcheck.length +
  DOMAIN_CATALOG.government.length +
  DOMAIN_CATALOG.news.length;

const TRUSTED_TIERS: ReadonlySet<DomainTier> = new Set([
  "factcheck",
  "government",
  "news",
]);

export function isTrustedTier(tier: string): boolean {
  return TRUSTED_TIERS.has(tier as DomainTier);
}

export function normalizeDomainTier(raw: string): DomainTier {
  if (raw in DOMAIN_TIER_META) {
    return raw as DomainTier;
  }
  return "other";
}

export function extractUrlParts(
  raw: string
): { domain: string; pathname: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    return {
      domain: parsed.hostname.toLowerCase().replace(/^www\./, ""),
      pathname: parsed.pathname || "",
    };
  } catch {
    return null;
  }
}

export function extractDomainFromInput(raw: string): string | null {
  return extractUrlParts(raw)?.domain ?? null;
}

function matchesRuleList(
  domain: string,
  list: string[],
  pathname: string = ""
): boolean {
  const normalizedTarget = pathname
    ? `${domain}${pathname.toLowerCase()}`
    : domain;

  return list.some((entry) => {
    const rule = entry.toLowerCase();
    if (rule.includes("/")) {
      return (
        normalizedTarget === rule ||
        normalizedTarget.startsWith(`${rule}/`) ||
        normalizedTarget.startsWith(`${rule}?`) ||
        normalizedTarget.endsWith(`.${rule}`)
      );
    }
    return domain === rule || domain.endsWith(`.${rule}`);
  });
}

export function classifyDomain(
  domain: string,
  pathname: string = ""
): DomainPrecheck {
  let tier: DomainTier = "other";

  if (matchesRuleList(domain, DOMAIN_CATALOG.factcheck, pathname)) {
    tier = "factcheck";
  } else if (matchesRuleList(domain, DOMAIN_CATALOG.government, pathname)) {
    tier = "government";
  } else if (matchesRuleList(domain, DOMAIN_CATALOG.news, pathname)) {
    tier = "news";
  } else if (matchesRuleList(domain, DOMAIN_CATALOG.graylist, pathname)) {
    tier = "graylist";
  }

  const meta = DOMAIN_TIER_META[tier];
  return {
    domain,
    tier,
    isTrusted: TRUSTED_TIERS.has(tier),
    label: meta.label,
    weight: meta.weight,
  };
}
