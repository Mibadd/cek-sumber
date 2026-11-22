"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Eye, FileText, Link2, ShieldCheck } from "lucide-react";
import type { PreScanAnalysis } from "@/lib/forensics";

interface PreScanTelemetryProps {
  analysis: PreScanAnalysis;
  showTriggerPreview: boolean;
  onToggleTriggerPreview: () => void;
}

export default function PreScanTelemetry({
  analysis,
  showTriggerPreview,
  onToggleTriggerPreview,
}: PreScanTelemetryProps) {
  const hasLinguisticSignal =
    analysis.sensationalMatches.length > 0 ||
    analysis.hasExcessiveCaps ||
    analysis.hasUrgentPunctuation;

  const signalSummary =
    analysis.sensationalMatches.length > 0
      ? `${analysis.sensationalMatches.length} pemicu sensasional`
      : analysis.hasExcessiveCaps
      ? "dominan huruf kapital"
      : "tanda baca berlebih";

  return (
    <AnimatePresence>
      {analysis.charCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          className="mt-4 pt-3.5 border-t border-dashed border-rule flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            {/* Detected Type Chip */}
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-paper-subtle font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
              {analysis.inputType === "url" ? (
                <>
                  <Link2 className="w-3 h-3" />
                  Tautan Terdeteksi
                </>
              ) : (
                <>
                  <FileText className="w-3 h-3" />
                  Klaim Teks
                </>
              )}
            </span>

            {/* Live Domain Classification Badge */}
            {analysis.domainInfo && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-mono text-[10px] border ${
                  analysis.domainInfo.isTrusted
                    ? "bg-forest/8 border-forest/30 text-forest"
                    : analysis.domainInfo.tier === "graylist"
                    ? "bg-ochre/10 border-ochre/30 text-ochre"
                    : "bg-paper-subtle border-rule text-ink-secondary"
                }`}
              >
                {analysis.domainInfo.isTrusted ? (
                  <ShieldCheck className="w-3 h-3" />
                ) : (
                  <Eye className="w-3 h-3" />
                )}
                <span>
                  {analysis.domainInfo.domain} • {analysis.domainInfo.label} (
                  {analysis.domainInfo.weight}%)
                </span>
              </span>
            )}

            {/* Live Linguistic / Sensational Signal Detector */}
            {hasLinguisticSignal && (
              <button
                type="button"
                onClick={() => {
                  if (analysis.sensationalMatches.length > 0) {
                    onToggleTriggerPreview();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-vermilion/8 border border-vermilion/25 text-vermilion font-mono text-[10px] hover:bg-vermilion/15 transition-colors cursor-pointer"
                title="Klik untuk menyorot kata pemicu di teks"
              >
                <AlertTriangle className="w-3 h-3" />
                <span>Pra-pindai: {signalSummary}</span>
                {analysis.sensationalMatches.length > 0 && (
                  <span className="underline ml-0.5">
                    {showTriggerPreview ? "sembunyikan" : "sorot"}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Live Character & Readiness Counter */}
          <div className="font-mono text-[11px] text-ink-faint flex items-center gap-2.5 ml-auto">
            {analysis.readiness === "short" && (
              <span className="text-ochre">Minimal 5 karakter</span>
            )}
            <span>
              {analysis.wordCount} kata · {analysis.charCount}/5.000
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
