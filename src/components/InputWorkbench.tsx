"use client";

import { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Link2,
  ScanLine,
  ArrowRight,
  ClipboardPaste,
  X,
  Globe,
  Check,
  CornerDownLeft,
} from "lucide-react";
import { TOTAL_INDEXED_DOMAINS } from "@/lib/domainCatalog";
import { analyzeInputLive, splitTextByTriggers } from "@/lib/forensics";
import type { OCRController } from "@/types/factCheck";
import OcrScannerPanel from "@/components/workbench/OcrScannerPanel";
import PreScanTelemetry from "@/components/workbench/PreScanTelemetry";
import SampleCasesGrid from "@/components/workbench/SampleCasesGrid";

export type WorkbenchMode = "text" | "url" | "ocr";

interface InputWorkbenchProps {
  inputText: string;
  setInputText: (val: string) => void;
  onSubmit: (text: string) => void;
  loading: boolean;
  ocr: OCRController;
  showSamples: boolean;
}

const MODES: { id: WorkbenchMode; label: string; icon: typeof FileText }[] = [
  { id: "text", label: "Teks / Pesan", icon: FileText },
  { id: "url", label: "Tautan Berita", icon: Link2 },
  { id: "ocr", label: "Pindai Gambar", icon: ScanLine },
];

export default function InputWorkbench({
  inputText,
  setInputText,
  onSubmit,
  loading,
  ocr,
  showSamples,
}: InputWorkbenchProps) {
  const [mode, setMode] = useState<WorkbenchMode>("text");
  const [isDragging, setIsDragging] = useState(false);
  const [showTriggerPreview, setShowTriggerPreview] = useState(false);
  const [pastedFeedback, setPastedFeedback] = useState(false);
  const [recentSampleId, setRecentSampleId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isBusy = loading || ocr.isScanning;
  const analysis = useMemo(() => analyzeInputLive(inputText), [inputText]);

  const highlightedSegments = useMemo(
    () => (showTriggerPreview ? splitTextByTriggers(inputText) : []),
    [inputText, showTriggerPreview]
  );

  const triggerImageScan = useCallback(
    async (file: File) => {
      setMode("ocr");
      const extracted = await ocr.scanImage(file);
      if (extracted) setInputText(extracted);
    },
    [ocr, setInputText]
  );

  // Global Ctrl+V screenshot paste support
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      if (isBusy) return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            triggerImageScan(file);
            return;
          }
        }
      }
    };

    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, [isBusy, triggerImageScan]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await triggerImageScan(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isBusy) return;
    const file = e.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) {
      await triggerImageScan(file);
    }
  };

  const handlePasteClipboard = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText) {
        setInputText(clipText);
        setPastedFeedback(true);
        setTimeout(() => setPastedFeedback(false), 1600);
        textareaRef.current?.focus();
      }
    } catch {
      textareaRef.current?.focus();
    }
  };

  const handleSelectSample = (sampleId: string, content: string) => {
    setMode("text");
    setInputText(content);
    setRecentSampleId(sampleId);
    setShowTriggerPreview(false);
    setTimeout(() => setRecentSampleId(null), 1200);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isBusy && analysis.readiness === "ready") {
        onSubmit(inputText);
      }
    }
  };

  const handleClear = () => {
    setInputText("");
    ocr.clearPreview();
    setShowTriggerPreview(false);
  };

  const canSubmit = !isBusy && analysis.readiness === "ready";

  return (
    <section className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={`relative rounded-xl bg-paper-card border transition-all duration-200 shadow-dossier overflow-hidden ${
          isDragging
            ? "border-vermilion ring-2 ring-vermilion/20"
            : "border-rule-strong focus-within:border-ink"
        }`}
      >
        {/* Drag-and-Drop Overlay */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-paper-card/95 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 border-2 border-dashed border-vermilion m-2 rounded-lg"
            >
              <div className="w-12 h-12 rounded-full bg-vermilion/10 text-vermilion flex items-center justify-center mb-3">
                <ScanLine className="w-6 h-6" />
              </div>
              <p className="font-serif text-xl font-semibold text-ink">
                Lepaskan tangkapan layar di sini
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Teks berita di dalam gambar akan diekstrak otomatis melalui OCR Bahasa
                Indonesia
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Top Mode Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 border-b border-rule bg-paper/60">
          <div className="flex items-center gap-1" role="tablist" aria-label="Mode input">
            {MODES.map((m) => {
              const Icon = m.icon;
              const isActive = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setMode(m.id)}
                  className={`relative flex items-center gap-2 px-3 sm:px-3.5 py-3 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? "text-vermilion" : "text-ink-faint"
                    }`}
                  />
                  <span>{m.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="workbench-tab"
                      transition={{ type: "spring", stiffness: 460, damping: 36 }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-ink"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 py-2">
            {mode !== "ocr" && (
              <button
                type="button"
                onClick={handlePasteClipboard}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-ink-secondary hover:text-ink hover:bg-paper-subtle transition-colors disabled:opacity-40 cursor-pointer"
              >
                {pastedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-forest" />
                    <span className="text-forest">Tertempel</span>
                  </>
                ) : (
                  <>
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tempel</span>
                  </>
                )}
              </button>
            )}

            {(inputText || ocr.previewUrl) && (
              <button
                type="button"
                onClick={handleClear}
                disabled={isBusy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium text-ink-muted hover:text-vermilion hover:bg-vermilion/8 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Bersihkan</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Mode Body */}
        <div className="p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {mode === "ocr" ? (
              <OcrScannerPanel
                ocr={ocr}
                inputText={inputText}
                onChangeText={setInputText}
                onKeyDown={handleKeyDown}
                onPickFile={() => fileInputRef.current?.click()}
                disabled={isBusy}
              />
            ) : mode === "url" ? (
              <motion.div
                key="url-panel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <label
                  htmlFor="url-input"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted"
                >
                  Alamat Tautan Artikel / Postingan
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-ink-faint absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="url-input"
                    type="url"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isBusy}
                    maxLength={5000}
                    placeholder="https://contoh-berita.com/artikel-yang-ingin-dicek"
                    className="w-full pl-11 pr-4 py-4 rounded-lg bg-paper/60 border border-rule font-mono text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:border-ink transition-colors"
                  />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Tip: Tempel URL lengkap. CekDulu akan langsung mengenali klasifikasi
                  domain dan menelusuri silang kontennya di kanal kredibel.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="text-panel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <textarea
                  ref={textareaRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isBusy}
                  maxLength={5000}
                  rows={5}
                  placeholder="Tempel isi pesan WhatsApp berantai, kutipan berita, judul artikel, atau tautan yang ingin Anda uji kebenarannya..."
                  className="w-full bg-transparent text-base sm:text-[17px] leading-[1.65] text-ink placeholder:text-ink-faint focus:outline-none resize-none"
                />

                <AnimatePresence>
                  {showTriggerPreview && analysis.sensationalMatches.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-3.5 rounded-lg bg-paper border border-rule space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ochre font-semibold">
                            Sorotan Frasa Provokatif / Sensasional
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowTriggerPreview(false)}
                            className="font-mono text-[10px] text-ink-muted hover:text-ink cursor-pointer"
                          >
                            Tutup
                          </button>
                        </div>
                        <p className="text-sm leading-relaxed text-ink-secondary">
                          {highlightedSegments.map((seg, i) =>
                            seg.highlighted ? (
                              <mark
                                key={i}
                                className="px-1 py-0.5 mx-0.5 rounded bg-vermilion/15 text-vermilion font-semibold border-b border-vermilion/40"
                              >
                                {seg.text}
                              </mark>
                            ) : (
                              <span key={i}>{seg.text}</span>
                            )
                          )}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <PreScanTelemetry
            analysis={analysis}
            showTriggerPreview={showTriggerPreview}
            onToggleTriggerPreview={() => setShowTriggerPreview((prev) => !prev)}
          />
        </div>

        {/* Action Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-rule bg-paper/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-ink-muted">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-paper-card border border-rule text-ink-secondary hover:border-ink hover:text-ink transition-colors disabled:opacity-40 cursor-pointer"
            >
              <ScanLine className="w-3.5 h-3.5" />
              <span>Unggah Gambar</span>
            </button>
            <span className="hidden md:inline font-mono text-[11px] text-ink-faint">
              Silang {TOTAL_INDEXED_DOMAINS}+ indeks domain •{" "}
              <span className="inline-flex items-center gap-0.5">
                Ctrl+<CornerDownLeft className="w-3 h-3 inline" />
              </span>
            </span>
          </div>

          <motion.button
            type="button"
            whileTap={canSubmit ? { y: 1.5 } : undefined}
            onClick={() => onSubmit(inputText)}
            disabled={!canSubmit}
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-lg bg-ink text-paper-card text-sm font-semibold tracking-tight shadow-press hover:bg-vermilion transition-colors disabled:opacity-40 disabled:shadow-none disabled:hover:bg-ink disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{loading ? "Sedang Memverifikasi..." : "Mulai Verifikasi"}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>
        </div>
      </div>

      <SampleCasesGrid
        visible={showSamples && !loading}
        recentSampleId={recentSampleId}
        onSelectSample={handleSelectSample}
      />
    </section>
  );
}
