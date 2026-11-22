"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, X } from "lucide-react";
import Header from "@/components/Header";
import InputWorkbench from "@/components/InputWorkbench";
import AnalysisTracker from "@/components/AnalysisTracker";
import HistoryList from "@/components/HistoryList";
import ResultPanel from "@/components/ResultPanel";
import SourceDirectoryDrawer from "@/components/SourceDirectoryDrawer";
import { useCheckFact } from "@/hooks/useCheckFact";
import { useOCR } from "@/hooks/useOCR";
import type { HistoryEntry } from "@/types/factCheck";

export default function Home() {
  const [inputText, setInputText] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultAnchorRef = useRef<HTMLDivElement>(null);

  const factCheck = useCheckFact();
  const ocr = useOCR();

  useEffect(() => {
    if (factCheck.result && resultAnchorRef.current) {
      resultAnchorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [factCheck.result]);

  const headerStatus = factCheck.loading
    ? "analyzing"
    : ocr.isScanning
    ? "scanning"
    : "idle";

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const handleResetHome = () => {
    factCheck.resetResult();
    scrollToTop();
  };

  const handleSelectHistoryText = (text: string) => {
    setInputText(text);
    factCheck.resetResult();
    scrollToTop();
  };

  const handleOpenCachedHistory = (entry: HistoryEntry) => {
    setInputText(entry.text);
    factCheck.openCachedResult(entry);
  };

  const handleNewCheck = () => {
    setInputText("");
    ocr.clearPreview();
    factCheck.resetResult();
    scrollToTop();
  };

  return (
    <div className="min-h-screen bg-editorial-desk text-ink flex flex-col">
      <Header
        compact={Boolean(factCheck.result)}
        status={headerStatus}
        onOpenSources={() => setDrawerOpen(true)}
        onResetHome={handleResetHome}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-8">
        <InputWorkbench
          inputText={inputText}
          setInputText={setInputText}
          onSubmit={factCheck.checkFact}
          loading={factCheck.loading}
          ocr={ocr}
          showSamples={!factCheck.result && !inputText.trim()}
        />

        <AnimatePresence>
          {factCheck.error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="p-4 rounded-xl bg-vermilion/8 border border-vermilion/30 text-vermilion text-sm flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">
                    Pemeriksaan tidak dapat diselesaikan
                  </div>
                  <p className="text-xs sm:text-sm text-vermilion/90 mt-0.5">
                    {factCheck.error}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={factCheck.resetResult}
                aria-label="Tutup pesan kesalahan"
                className="p-1 rounded hover:bg-vermilion/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {factCheck.loading && (
            <AnalysisTracker
              activeStepIndex={factCheck.activeStepIndex}
              elapsedSeconds={factCheck.elapsedSeconds}
              queryPreview={inputText}
            />
          )}
        </AnimatePresence>

        <div ref={resultAnchorRef} className="scroll-mt-20">
          <AnimatePresence mode="wait">
            {factCheck.result && !factCheck.loading && (
              <ResultPanel
                key={factCheck.result.id || factCheck.result.claim}
                data={factCheck.result}
                onNewCheck={handleNewCheck}
                onReverify={() =>
                  factCheck.checkFact(
                    factCheck.result?.originalInput || inputText
                  )
                }
              />
            )}
          </AnimatePresence>
        </div>

        {!factCheck.loading && (
          <HistoryList
            items={factCheck.history}
            onSelectText={handleSelectHistoryText}
            onOpenCached={handleOpenCachedHistory}
            onRemoveItem={factCheck.removeHistoryItem}
            onClear={factCheck.clearHistory}
          />
        )}
      </main>

      <footer className="border-t border-rule bg-paper/80 mt-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <div className="flex items-center gap-2.5">
            <span className="font-serif text-base font-bold text-ink">
              CekDulu<span className="text-vermilion">.</span>
            </span>
            <span className="text-rule-strong">|</span>
            <span>Meja Verifikasi Fakta & Silang Sumber Publik</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-faint">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="underline underline-offset-4 hover:text-ink transition-colors cursor-pointer"
            >
              Indeks Sumber
            </button>
            <span>•</span>
            <span>Gunakan sebagai alat bantu verifikasi mandiri</span>
            <span>•</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      <SourceDirectoryDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
