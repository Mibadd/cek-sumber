"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
} from "lucide-react";
import {
  DOMAIN_TIER_META,
  isTrustedTier,
  normalizeDomainTier,
} from "@/lib/domainCatalog";
import type { DomainTier, SourceData } from "@/types/factCheck";

interface SourcesBoardProps {
  sources: SourceData[];
}

type SourceFilter = "all" | "factcheck" | "government" | "news" | "other";

const TIER_BADGE_STYLES: Record<DomainTier, string> = {
  factcheck: "bg-forest/12 text-forest",
  government: "bg-ink/10 text-ink",
  news: "bg-paper-warm text-ink-secondary",
  graylist: "bg-ochre/12 text-ochre",
  other: "bg-paper-subtle text-ink-muted",
};

const SNIPPET_PREVIEW_LIMIT = 150;

export default function SourcesBoard({ sources }: SourcesBoardProps) {
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const counts = useMemo(() => {
    const result = {
      all: sources.length,
      factcheck: 0,
      government: 0,
      news: 0,
      other: 0,
    };

    for (const s of sources) {
      if (s.category === "factcheck") result.factcheck++;
      else if (s.category === "government") result.government++;
      else if (s.category === "news") result.news++;
      else result.other++;
    }
    return result;
  }, [sources]);

  const trustedCount = counts.factcheck + counts.government + counts.news;
  const trustedPct =
    sources.length > 0 ? Math.round((trustedCount / sources.length) * 100) : 0;

  const activeFilters = useMemo(() => {
    const allTabs: { key: SourceFilter; label: string; count: number }[] = [
      { key: "all", label: "Semua", count: counts.all },
      { key: "factcheck", label: "Cek Fakta", count: counts.factcheck },
      { key: "government", label: "Pemerintah", count: counts.government },
      { key: "news", label: "Media", count: counts.news },
      { key: "other", label: "Lainnya", count: counts.other },
    ];
    return allTabs.filter((tab) => tab.key === "all" || tab.count > 0);
  }, [counts]);

  const filteredSources = useMemo(() => {
    if (sourceFilter === "all") return sources;
    if (sourceFilter === "other") {
      return sources.filter((s) => !isTrustedTier(s.category));
    }
    return sources.filter((s) => s.category === sourceFilter);
  }, [sources, sourceFilter]);

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="lg:col-span-8 rounded-xl bg-paper-card border border-rule-strong shadow-dossier overflow-hidden">
      <div className="px-5 py-4 border-b border-rule bg-paper/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-xl font-semibold text-ink">
              Referensi Silang Sumber
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              {sources.length > 0
                ? `${trustedCount} dari ${sources.length} referensi berasal dari kanal terverifikasi.`
                : "Tidak ditemukan rujukan relevan pada pencarian saat ini."}
            </p>
          </div>

          {sources.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 rounded-full bg-paper-subtle overflow-hidden">
                <div
                  className="h-full bg-forest rounded-full transition-all duration-500"
                  style={{ width: `${trustedPct}%` }}
                />
              </div>
              <span className="font-mono text-[11px] font-semibold text-ink">
                {trustedPct}%
              </span>
            </div>
          )}
        </div>

        {sources.length > 0 && activeFilters.length > 1 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {activeFilters.map((filter) => {
              const isActive = sourceFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setSourceFilter(filter.key)}
                  className={`relative px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "text-paper-card"
                      : "text-ink-secondary bg-paper-card border border-rule hover:border-ink"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="source-filter-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-md bg-ink"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{filter.label}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? "text-paper-warm" : "text-ink-faint"
                      }`}
                    >
                      {filter.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredSources.map((source, idx) => {
            const trusted = isTrustedTier(source.category);
            const tier = normalizeDomainTier(source.category);
            const tierMeta = DOMAIN_TIER_META[tier];
            const sourceKey = `${source.url}-${idx}`;
            const isExpanded = Boolean(expandedKeys[sourceKey]);
            const isLongSnippet =
              Boolean(source.snippet) &&
              source.snippet.length > SNIPPET_PREVIEW_LIMIT;
            const monogram = (source.domain || "S").charAt(0).toUpperCase();

            return (
              <motion.div
                layout
                key={sourceKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="group rounded-lg border border-rule bg-paper/45 hover:bg-paper-card hover:border-ink transition-all p-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-6 h-6 rounded bg-paper-subtle border border-rule font-mono text-xs font-bold text-ink flex items-center justify-center shrink-0">
                      {monogram}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider font-semibold ${TIER_BADGE_STYLES[tier]}`}
                    >
                      {tierMeta.shortLabel}
                    </span>

                    {trusted && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-forest font-medium">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Terverifikasi
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="hidden sm:flex items-center gap-1.5 font-mono text-[10px] text-ink-muted">
                      <div className="w-14 h-1.5 rounded-full bg-paper-subtle overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            trusted ? "bg-forest" : "bg-ochre"
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(8, source.relevanceScore))}%`,
                          }}
                        />
                      </div>
                      <span className="tabular-nums">{source.relevanceScore}%</span>
                    </div>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Buka sumber ${source.title}`}
                      className="p-1.5 rounded-md border border-transparent group-hover:border-rule text-ink-muted group-hover:text-vermilion transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block"
                >
                  <h4 className="font-serif text-base sm:text-[17px] font-semibold text-ink group-hover:text-vermilion transition-colors leading-snug mb-1">
                    {source.title}
                  </h4>
                </a>

                <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-faint mb-2">
                  <Globe className="w-3 h-3" />
                  <span className="truncate">{source.domain}</span>
                </div>

                {source.snippet && (
                  <div>
                    <p
                      className={`text-xs sm:text-[13px] text-ink-secondary leading-relaxed ${
                        isExpanded ? "" : "line-clamp-2"
                      }`}
                    >
                      {source.snippet}
                    </p>
                    {isLongSnippet && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(sourceKey)}
                        className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted hover:text-ink cursor-pointer"
                      >
                        {isExpanded ? (
                          <>
                            <span>Ringkas</span>
                            <ChevronUp className="w-3 h-3" />
                          </>
                        ) : (
                          <>
                            <span>Baca cuplikan penuh</span>
                            <ChevronDown className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredSources.length === 0 && (
          <div className="py-12 px-4 text-center rounded-lg border border-dashed border-rule-strong bg-paper/50">
            <p className="font-serif text-lg text-ink-secondary">
              Belum ditemukan sumber pembanding yang cocok.
            </p>
            <p className="text-xs text-ink-muted mt-1 max-w-sm mx-auto">
              Ketiadaan berita dari kanal terpercaya sering menjadi tanda informasi
              tersebut belum terkonfirmasi secara publik.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
