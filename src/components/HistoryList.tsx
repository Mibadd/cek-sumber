"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Clock, Trash2, X, ArrowUpRight, RotateCcw } from "lucide-react";
import { getVerdictPresentation } from "@/lib/verdict";
import type { HistoryEntry } from "@/types/factCheck";

interface HistoryListProps {
  items: HistoryEntry[];
  onSelectText: (text: string) => void;
  onOpenCached: (entry: HistoryEntry) => void;
  onRemoveItem: (text: string) => void;
  onClear: () => void;
}

export default function HistoryList({
  items,
  onSelectText,
  onOpenCached,
  onRemoveItem,
  onClear,
}: HistoryListProps) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between border-b border-rule pb-2">
        <h3 className="font-mono text-[11px] uppercase tracking-[0.15em] text-ink-muted flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-ink" />
          Arsip Pemeriksaan Terakhir ({items.length})
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted hover:text-vermilion transition-colors cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Bersihkan Arsip</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        <AnimatePresence mode="popLayout">
          {items.map((entry) => {
            const hasCached = Boolean(entry.result);
            const score = entry.result?.risk.score;
            const level = entry.result?.risk.level;
            const verdict = hasCached ? getVerdictPresentation(level) : null;

            return (
              <motion.div
                layout
                key={entry.text}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className="group relative rounded-lg bg-paper-card border border-rule hover:border-ink transition-all p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      hasCached ? onOpenCached(entry) : onSelectText(entry.text)
                    }
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <p className="text-xs sm:text-[13px] font-medium text-ink group-hover:text-vermilion transition-colors line-clamp-2 leading-snug">
                      {entry.text}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(entry.text)}
                    aria-label="Hapus dari arsip"
                    className="p-1 rounded text-ink-faint hover:text-vermilion hover:bg-vermilion/8 transition-colors opacity-60 group-hover:opacity-100 cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-rule/70">
                  {verdict && typeof score === "number" ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-[10px] font-semibold ${verdict.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${verdict.dotClass}`}
                      />
                      <span className="capitalize">{level}</span>
                      <span>· {score}/100</span>
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-ink-faint">
                      Tersimpan di arsip
                    </span>
                  )}

                  <div className="flex items-center gap-1.5">
                    {hasCached && (
                      <button
                        type="button"
                        onClick={() => onSelectText(entry.text)}
                        title="Muat ulang ke editor"
                        className="p-1 rounded text-ink-muted hover:text-ink hover:bg-paper-subtle transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        hasCached ? onOpenCached(entry) : onSelectText(entry.text)
                      }
                      className="inline-flex items-center gap-0.5 font-mono text-[10px] text-ink-secondary hover:text-vermilion transition-colors cursor-pointer"
                    >
                      <span>{hasCached ? "Buka" : "Muat"}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
