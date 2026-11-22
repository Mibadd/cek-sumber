"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Check,
  Copy,
  RotateCcw,
  Scale,
  Highlighter,
  FileSearch,
} from "lucide-react";
import { findSensationalMatches, splitTextByTriggers } from "@/lib/forensics";
import { formatShareSummary, getVerdictPresentation } from "@/lib/verdict";
import type { ResultData, RiskTone } from "@/types/factCheck";
import RiskDial from "@/components/result/RiskDial";
import SourcesBoard from "@/components/result/SourcesBoard";
import VerificationChecklist from "@/components/result/VerificationChecklist";

interface ResultPanelProps {
  data: ResultData;
  onNewCheck?: () => void;
  onReverify?: () => void;
}

const VERDICT_ICONS: Record<RiskTone, typeof ShieldAlert> = {
  high: ShieldAlert,
  medium: AlertTriangle,
  low: CheckCircle2,
};

export default function ResultPanel({
  data,
  onNewCheck,
  onReverify,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false);
  const [highlightTriggers, setHighlightTriggers] = useState(true);

  const verdict = getVerdictPresentation(data.risk.level);
  const VerdictIcon = VERDICT_ICONS[verdict.tone];

  const claimTriggers = useMemo(
    () => findSensationalMatches(data.claim),
    [data.claim]
  );

  const claimSegments = useMemo(
    () =>
      highlightTriggers && claimTriggers.length > 0
        ? splitTextByTriggers(data.claim)
        : [{ text: data.claim, highlighted: false }],
    [data.claim, highlightTriggers, claimTriggers.length]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(formatShareSummary(data));
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const dossierCode = data.id
    ? data.id.replace(/^chk_/i, "CHK-").slice(0, 14)
    : "CHK-LAPORAN";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      {/* MAIN VERDICT DOSSIER SHEET */}
      <div className="rounded-xl bg-paper-card border border-rule-strong shadow-dossier overflow-hidden">
        <div className={`h-1.5 w-full ${verdict.topBarClass}`} />

        {/* Metadata & Actions Bar */}
        <div className="px-5 sm:px-6 py-3 border-b border-rule bg-paper/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-ink-muted">
            <span className="font-semibold text-ink tracking-wider">
              DOSSIER #{dossierCode}
            </span>
            <span className="text-rule-strong">•</span>
            <span className="uppercase">
              TIPE: {data.inputType === "url" ? "TAUTAN URL" : "KLAIM TEKS"}
            </span>
            {typeof data.remainingLimit === "number" && (
              <>
                <span className="text-rule-strong hidden sm:inline">•</span>
                <span className="hidden sm:inline">
                  KUOTA TERSISA: {data.remainingLimit}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onReverify && (
              <button
                type="button"
                onClick={onReverify}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-rule bg-paper-card text-xs font-medium text-ink-secondary hover:text-ink hover:border-ink transition-colors cursor-pointer"
                title="Jalankan ulang pengecekan pada klaim ini"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Cek Ulang</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                copied
                  ? "bg-forest text-paper-card border border-forest"
                  : "bg-ink text-paper-card border border-ink hover:bg-vermilion hover:border-vermilion"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Disalin ke Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Ringkasan</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Verdict Hero Grid */}
        <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[11px] font-semibold uppercase tracking-wider ${verdict.badgeClass}`}
              >
                <VerdictIcon className="w-3.5 h-3.5" />
                Tingkat Risiko: {data.risk.level}
              </span>

              <motion.div
                initial={{ opacity: 0, scale: 1.55, rotate: -14 }}
                animate={{ opacity: 1, scale: 1, rotate: -4 }}
                transition={{
                  delay: 0.25,
                  type: "spring",
                  stiffness: 380,
                  damping: 20,
                }}
                className={`stamp-frame px-2.5 py-0.5 rounded-sm font-mono text-[10px] font-bold tracking-[0.2em] uppercase select-none ${verdict.stampClass}`}
              >
                {verdict.stamp}
              </motion.div>
            </div>

            <h2 className="font-serif text-2xl sm:text-[1.85rem] font-semibold leading-tight text-ink">
              {verdict.headline}
            </h2>

            <p className="text-sm text-ink-secondary leading-relaxed">
              {verdict.subline}
            </p>
          </div>

          <div className="md:col-span-5 md:border-l md:border-rule md:pl-6 flex justify-center">
            <RiskDial score={data.risk.score} strokeHex={verdict.strokeHex} />
          </div>
        </div>

        {/* Extracted Claim Pull-Quote */}
        <div className="px-5 sm:px-7 py-5 border-t border-rule bg-paper/55">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted flex items-center gap-1.5">
              <FileSearch className="w-3.5 h-3.5 text-ink" />
              Inti Klaim yang Diuji
            </span>

            {claimTriggers.length > 0 && (
              <button
                type="button"
                onClick={() => setHighlightTriggers((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-mono text-[10px] transition-colors cursor-pointer ${
                  highlightTriggers
                    ? "bg-vermilion/10 border-vermilion/30 text-vermilion"
                    : "bg-paper-card border-rule text-ink-muted hover:text-ink"
                }`}
              >
                <Highlighter className="w-3 h-3" />
                <span>
                  {highlightTriggers ? "Sorotan pemicu aktif" : "Sorot kata pemicu"} (
                  {claimTriggers.length})
                </span>
              </button>
            )}
          </div>

          <blockquote className="relative pl-5 border-l-2 border-ink">
            <p className="font-serif text-lg sm:text-xl leading-relaxed text-ink">
              &ldquo;
              {claimSegments.map((seg, idx) =>
                seg.highlighted ? (
                  <mark
                    key={idx}
                    className="px-1 py-0.5 rounded bg-vermilion/15 text-vermilion not-italic font-medium border-b border-vermilion/40"
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={idx}>{seg.text}</span>
                )
              )}
              &rdquo;
            </p>
          </blockquote>
        </div>

        {/* Forensic Analysis Reasons */}
        <div className="px-5 sm:px-7 py-5 border-t border-rule space-y-3">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-ink-muted">
            <Scale className="w-3.5 h-3.5 text-ink" />
            <span>Catatan Analisis Silang (NLI)</span>
          </div>

          <div className="space-y-2.5">
            {data.risk.reasons.map((reason, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.08 }}
                className="flex items-start gap-3.5 p-3.5 rounded-lg bg-paper border border-rule"
              >
                <span className="font-mono text-xs font-semibold text-ink-muted bg-paper-card border border-rule px-2 py-0.5 rounded shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-ink-secondary">{reason}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* LOWER TWO-COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SourcesBoard sources={data.sources} />
        <VerificationChecklist tips={data.tips} onNewCheck={onNewCheck} />
      </div>
    </motion.article>
  );
}
