"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BookOpenCheck, Radio, ShieldCheck } from "lucide-react";
import { TOTAL_INDEXED_DOMAINS } from "@/lib/domainCatalog";

interface HeaderProps {
  compact?: boolean;
  status: "idle" | "scanning" | "analyzing";
  onOpenSources: () => void;
  onResetHome?: () => void;
}

function formatEditorialDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

export default function Header({
  compact = false,
  status,
  onOpenSources,
  onResetHome,
}: HeaderProps) {
  const [todayLabel, setTodayLabel] = useState<string>("EDISI HARI INI");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setTodayLabel(formatEditorialDate(new Date()));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const statusConfig = {
    idle: {
      dot: "bg-forest",
      pulse: false,
      label: "SIAP MEMERIKSA",
    },
    scanning: {
      dot: "bg-ochre",
      pulse: true,
      label: "MEMINDAI OCR",
    },
    analyzing: {
      dot: "bg-vermilion",
      pulse: true,
      label: "MENELUSURI SUMBER",
    },
  }[status];

  return (
    <header className="w-full">
      {/* Top Editorial Masthead Bar */}
      <div className="border-b border-rule bg-paper/90 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onResetHome}
              className="group flex items-baseline gap-0.5 text-left focus:outline-none cursor-pointer"
              title="Kembali ke meja verifikasi"
            >
              <span className="font-serif text-2xl font-bold tracking-tight text-ink group-hover:text-vermilion transition-colors">
                CekDulu
              </span>
              <span className="font-serif text-2xl font-bold text-vermilion">.</span>
            </button>

            <span className="hidden sm:inline-block h-4 w-px bg-rule-strong" />

            <span className="hidden sm:inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted truncate">
              Meja Verifikasi Fakta
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <span
              suppressHydrationWarning
              className="hidden md:inline-block font-mono text-[11px] tracking-wider text-ink-faint"
            >
              {todayLabel}
            </span>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-paper-card border border-rule font-mono text-[10px] tracking-wider text-ink-secondary">
              <span className="relative flex h-2 w-2">
                {statusConfig.pulse && (
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${statusConfig.dot}`}
                  />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${statusConfig.dot}`}
                />
              </span>
              <span className="hidden sm:inline">{statusConfig.label}</span>
            </div>

            <button
              type="button"
              onClick={onOpenSources}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper-card border border-rule-strong text-xs font-medium text-ink hover:bg-ink hover:text-paper-card hover:border-ink transition-colors cursor-pointer"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              <span>Indeks Sumber</span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-paper-subtle text-ink-secondary group-hover:bg-white/15 group-hover:text-paper-card transition-colors">
                {TOTAL_INDEXED_DOMAINS}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Hero Masthead */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <motion.div
          layout
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`border-b border-rule ${
            compact ? "py-5" : "pt-8 pb-7 sm:pt-11 sm:pb-9"
          }`}
        >
          {compact ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-vermilion font-medium">
                  <Radio className="w-3.5 h-3.5" />
                  Laporan Verifikasi
                </span>
                <span className="text-rule-strong">/</span>
                <p className="text-sm text-ink-muted">
                  Tinjau bukti silang sumber sebelum membagikan informasi.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetHome}
                className="self-start sm:self-auto font-mono text-xs underline underline-offset-4 text-ink-secondary hover:text-vermilion transition-colors cursor-pointer"
              >
                + Periksa klaim baru
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-end">
              <div className="lg:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
                  <span className="w-5 h-px bg-vermilion" />
                  <span>Pemeriksaan Klaim & Silang Referensi</span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-[-0.02em] leading-[1.06] text-ink">
                  Periksa kabar viral{" "}
                  <span className="italic font-normal text-vermilion">
                    sebelum ikut menyebar.
                  </span>
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-3 lg:pb-1">
                <p className="text-sm sm:text-[15px] leading-relaxed text-ink-secondary">
                  Tempel pesan berantai, tautan berita, atau tangkapan layar. Sistem
                  membandingkan klaim langsung terhadap arsip pemeriksa fakta, media arus
                  utama, dan situs resmi.
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 font-mono text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                    {TOTAL_INDEXED_DOMAINS} kanal terverifikasi
                  </span>
                  <span>•</span>
                  <span>OCR Bahasa Indonesia</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </header>
  );
}
