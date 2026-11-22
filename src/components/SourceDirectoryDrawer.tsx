"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Search,
  ExternalLink,
  ShieldCheck,
  Landmark,
  Newspaper,
  Eye,
  AlertCircle,
} from "lucide-react";
import {
  DOMAIN_CATALOG,
  DOMAIN_TIER_META,
  classifyDomain,
  extractUrlParts,
} from "@/lib/domainCatalog";
import type { DomainTier } from "@/types/factCheck";

interface SourceDirectoryDrawerProps {
  open: boolean;
  onClose: () => void;
}

type FilterKey = "all" | "factcheck" | "government" | "news" | "graylist";

const TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "factcheck", label: "Cek Fakta" },
  { key: "government", label: "Pemerintah" },
  { key: "news", label: "Media" },
  { key: "graylist", label: "Pantauan" },
];

type CatalogItem = {
  domain: string;
  tier: Exclude<DomainTier, "other">;
  weight: number;
};

const ALL_ITEMS: CatalogItem[] = [
  ...DOMAIN_CATALOG.factcheck.map((domain) => ({
    domain,
    tier: "factcheck" as const,
    weight: DOMAIN_TIER_META.factcheck.weight,
  })),
  ...DOMAIN_CATALOG.government.map((domain) => ({
    domain,
    tier: "government" as const,
    weight: DOMAIN_TIER_META.government.weight,
  })),
  ...DOMAIN_CATALOG.news.map((domain) => ({
    domain,
    tier: "news" as const,
    weight: DOMAIN_TIER_META.news.weight,
  })),
  ...DOMAIN_CATALOG.graylist.map((domain) => ({
    domain,
    tier: "graylist" as const,
    weight: DOMAIN_TIER_META.graylist.weight,
  })),
];

function TierIcon({ tier }: { tier: Exclude<DomainTier, "other"> }) {
  switch (tier) {
    case "factcheck":
      return <ShieldCheck className="w-3.5 h-3.5 text-forest" />;
    case "government":
      return <Landmark className="w-3.5 h-3.5 text-ink" />;
    case "news":
      return <Newspaper className="w-3.5 h-3.5 text-ink-secondary" />;
    case "graylist":
      return <Eye className="w-3.5 h-3.5 text-ochre" />;
  }
}

export default function SourceDirectoryDrawer({
  open,
  onClose,
}: SourceDirectoryDrawerProps) {
  const [activeTab, setActiveTab] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ITEMS.filter((item) => {
      const matchTab = activeTab === "all" || item.tier === activeTab;
      if (!matchTab) return false;
      if (!q) return true;
      return (
        item.domain.toLowerCase().includes(q) ||
        DOMAIN_TIER_META[item.tier].label.toLowerCase().includes(q)
      );
    });
  }, [activeTab, query]);

  const liveDomainCheck = useMemo(() => {
    const q = query.trim();
    if (!q || !q.includes(".")) return null;
    const parts = extractUrlParts(q);
    if (!parts) return null;
    return classifyDomain(parts.domain, parts.pathname);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/35 backdrop-blur-[2px] z-40"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 36 }}
            aria-label="Indeks Sumber Terpercaya"
            className="fixed top-0 right-0 h-full w-full max-w-lg bg-paper border-l border-rule-strong z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-rule bg-paper-card flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-vermilion mb-1">
                  Indeks Kredibilitas Redaksi
                </p>
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Daftar Sumber & Bobot Domain
                </h2>
                <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                  Setiap referensi hasil pencarian dinilai bobotnya berdasarkan daftar
                  kanal berikut. Cari atau uji nama domain di bawah.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup indeks sumber"
                className="p-2 rounded-lg border border-rule text-ink-muted hover:text-ink hover:bg-paper-subtle transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Live Domain Lookup */}
            <div className="px-6 py-4 border-b border-rule space-y-3 bg-paper">
              <div className="relative">
                <Search className="w-4 h-4 text-ink-faint absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari atau uji domain (mis. turnbackhoax.id, kompas.com)..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-paper-card border border-rule text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-ink transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {liveDomainCheck && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-3 ${
                    liveDomainCheck.isTrusted
                      ? "bg-forest/8 border-forest/30 text-forest"
                      : liveDomainCheck.tier === "graylist"
                      ? "bg-ochre/10 border-ochre/30 text-ochre"
                      : "bg-paper-card border-rule-strong text-ink-secondary"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {liveDomainCheck.isTrusted ? (
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <div className="truncate">
                      <span className="font-mono font-semibold">
                        {liveDomainCheck.domain}
                      </span>{" "}
                      — {liveDomainCheck.label}
                    </div>
                  </div>
                  <span className="font-mono font-semibold shrink-0">
                    Bobot {liveDomainCheck.weight}%
                  </span>
                </motion.div>
              )}

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? "text-paper-card"
                          : "text-ink-secondary hover:text-ink bg-paper-card border border-rule"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="drawer-tab"
                          transition={{ type: "spring", stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-md bg-ink -z-0"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Domain List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2">
              {filtered.map((item) => {
                const meta = DOMAIN_TIER_META[item.tier];
                const href = `https://${item.domain}`;
                return (
                  <a
                    key={`${item.tier}-${item.domain}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center justify-between gap-3 p-3 rounded-lg bg-paper-card border border-rule hover:border-ink transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-md bg-paper-subtle border border-rule flex items-center justify-center shrink-0">
                        <TierIcon tier={item.tier} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-medium text-ink group-hover:text-vermilion transition-colors truncate">
                          {item.domain}
                        </div>
                        <div className="text-[11px] text-ink-muted">{meta.label}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <div className="font-mono text-xs font-semibold text-ink">
                          {item.weight}%
                        </div>
                        <div className="w-12 h-1 rounded-full bg-paper-subtle overflow-hidden mt-0.5">
                          <div
                            className={`h-full rounded-full ${
                              item.tier === "graylist" ? "bg-ochre" : "bg-forest"
                            }`}
                            style={{ width: `${item.weight}%` }}
                          />
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-ink-faint group-hover:text-ink transition-colors" />
                    </div>
                  </a>
                );
              })}

              {filtered.length === 0 && (
                <div className="py-12 text-center border border-dashed border-rule-strong rounded-xl bg-paper-card/50">
                  <p className="text-sm font-medium text-ink-secondary">
                    Tidak ada domain yang cocok dengan pencarian &ldquo;{query}&rdquo;.
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Domain di luar daftar ini tetap dapat dicek, dengan bobot awal 10%.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Legend */}
            <div className="px-6 py-3.5 border-t border-rule bg-paper-card font-mono text-[10px] text-ink-muted flex items-center justify-between">
              <span>TOTAL TERINDEKS: {ALL_ITEMS.length} DOMAIN</span>
              <span>DATA: CONFIG/DOMAINWHITELIST.JSON</span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
