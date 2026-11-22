"use client";

import { motion } from "framer-motion";
import { Check, Loader2, Radio } from "lucide-react";
import { PIPELINE_STAGES } from "@/hooks/useCheckFact";

interface AnalysisTrackerProps {
  activeStepIndex: number;
  elapsedSeconds: number;
  queryPreview: string;
}

export default function AnalysisTracker({
  activeStepIndex,
  elapsedSeconds,
  queryPreview,
}: AnalysisTrackerProps) {
  const progressPct = Math.min(96, ((activeStepIndex + 0.55) / PIPELINE_STAGES.length) * 100);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl bg-paper-card border border-rule-strong shadow-dossier overflow-hidden"
    >
      {/* Live Status Bar */}
      <div className="px-5 py-3.5 border-b border-rule bg-paper/80 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vermilion opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-vermilion" />
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-ink">
            Investigasi Sedang Berjalan
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-ink-secondary">
          <Radio className="w-3.5 h-3.5 text-vermilion animate-pulse" />
          <span className="tabular-nums">{elapsedSeconds.toFixed(1)} dtk</span>
        </div>
      </div>

      {/* Continuous hairline progress bar */}
      <div className="h-1 w-full bg-paper-subtle overflow-hidden">
        <motion.div
          initial={{ width: "8%" }}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="h-full bg-vermilion"
        />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Claim Snippet being analyzed */}
        <div className="px-4 py-3 rounded-lg bg-paper border-l-2 border-ink">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint mb-1">
            Objek Pemeriksaan
          </div>
          <p className="font-serif italic text-sm sm:text-base text-ink-secondary line-clamp-2">
            &ldquo;{queryPreview}&rdquo;
          </p>
        </div>

        {/* 4 Pipeline Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PIPELINE_STAGES.map((stage, idx) => {
            const isDone = idx < activeStepIndex;
            const isCurrent = idx === activeStepIndex;

            return (
              <div
                key={stage.id}
                className={`p-3.5 rounded-lg border transition-all duration-300 ${
                  isCurrent
                    ? "bg-paper border-ink shadow-press-sm"
                    : isDone
                    ? "bg-forest/5 border-forest/25"
                    : "bg-paper/40 border-rule opacity-55"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 font-mono text-xs font-semibold ${
                      isDone
                        ? "bg-forest text-paper-card"
                        : isCurrent
                        ? "bg-ink text-paper-card"
                        : "bg-paper-subtle text-ink-muted"
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      `0${idx + 1}`
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-ink">
                        {stage.label}
                      </h4>
                      {isCurrent && (
                        <span className="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-vermilion/12 text-vermilion">
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-ink-muted mt-0.5 leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
