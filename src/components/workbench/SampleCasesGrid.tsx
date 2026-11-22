"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Bookmark } from "lucide-react";
import { SAMPLE_CASES } from "@/lib/forensics";

interface SampleCasesGridProps {
  visible: boolean;
  recentSampleId: string | null;
  onSelectSample: (sampleId: string, content: string) => void;
}

export default function SampleCasesGrid({
  visible,
  recentSampleId,
  onSelectSample,
}: SampleCasesGridProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="space-y-2.5"
        >
          <div className="flex items-center justify-between px-0.5">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted flex items-center gap-1.5">
              <Bookmark className="w-3 h-3 text-vermilion" />
              Uji Cepat dengan Contoh Kasus
            </span>
            <span className="hidden sm:inline font-mono text-[10px] text-ink-faint">
              Klik kartu untuk memuat ke meja editor
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {SAMPLE_CASES.map((sample) => {
              const isJustPicked = recentSampleId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample.id, sample.content)}
                  className={`group text-left p-3.5 rounded-lg bg-paper-card border transition-all cursor-pointer ${
                    isJustPicked
                      ? "border-vermilion bg-vermilion/5"
                      : "border-rule hover:border-ink hover:-translate-y-0.5 shadow-press-sm"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-vermilion font-medium">
                      {sample.tag}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-ink-faint group-hover:text-ink group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div className="text-xs font-semibold text-ink mb-1">
                    {sample.title}
                  </div>
                  <p className="text-[11px] text-ink-muted line-clamp-2 leading-relaxed">
                    &ldquo;{sample.content}&rdquo;
                  </p>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
