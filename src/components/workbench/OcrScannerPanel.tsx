"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Image as ImageIcon, Upload } from "lucide-react";
import type { OCRController } from "@/types/factCheck";

interface OcrScannerPanelProps {
  ocr: OCRController;
  inputText: string;
  onChangeText: (val: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onPickFile: () => void;
  disabled: boolean;
}

export default function OcrScannerPanel({
  ocr,
  inputText,
  onChangeText,
  onKeyDown,
  onPickFile,
  disabled,
}: OcrScannerPanelProps) {
  const { isScanning, scanError, progress, statusText, previewUrl, fileName } =
    ocr;

  return (
    <motion.div
      key="ocr-panel"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="space-y-4"
    >
      {!previewUrl ? (
        <button
          type="button"
          onClick={onPickFile}
          disabled={disabled}
          className="w-full py-10 px-6 rounded-lg border-2 border-dashed border-rule-strong hover:border-ink bg-paper/50 hover:bg-paper-subtle/50 transition-all flex flex-col items-center justify-center text-center group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-xl bg-paper-card border border-rule-strong flex items-center justify-center mb-3 group-hover:-translate-y-0.5 transition-transform shadow-press-sm">
            <Upload className="w-5 h-5 text-ink" />
          </div>
          <p className="font-serif text-lg font-medium text-ink">
            Unggah tangkapan layar berita atau percakapan
          </p>
          <p className="text-xs text-ink-muted mt-1 max-w-md">
            Klik untuk memilih berkas JPG/PNG, seret gambar ke kotak ini, atau
            langsung tekan{" "}
            <kbd className="font-mono px-1.5 py-0.5 rounded bg-paper-card border border-rule text-[10px]">
              Ctrl + V
            </kbd>{" "}
            dari clipboard Anda.
          </p>
        </button>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Scanner Viewport */}
          <div className="md:col-span-5 relative rounded-lg border border-rule-strong bg-ink/5 overflow-hidden min-h-48 flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Pratinjau tangkapan layar OCR"
              className={`max-h-56 w-full object-contain transition-all duration-300 ${
                isScanning ? "opacity-80 contrast-105" : "opacity-100"
              }`}
            />

            {/* Viewfinder corner brackets */}
            <span className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-vermilion/80 pointer-events-none" />
            <span className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-vermilion/80 pointer-events-none" />
            <span className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-vermilion/80 pointer-events-none" />
            <span className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-vermilion/80 pointer-events-none" />

            {isScanning ? (
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute left-0 right-0 h-[3px] bg-vermilion shadow-[0_0_14px_rgba(200,62,43,0.9)] animate-scan-sweep" />
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-ink/85 text-paper-card backdrop-blur-xs">
                  <div className="flex items-center justify-between font-mono text-[10px] mb-1.5">
                    <span className="truncate pr-2">{statusText}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      className="h-full bg-vermilion"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-ink/80 text-paper-card text-[11px] font-mono">
                <span className="flex items-center gap-1.5 truncate">
                  <ImageIcon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{fileName || "gambar.png"}</span>
                </span>
                <button
                  type="button"
                  onClick={onPickFile}
                  className="underline hover:text-paper-warm shrink-0 cursor-pointer"
                >
                  Ganti
                </button>
              </div>
            )}
          </div>

          {/* Extracted Text Review Box */}
          <div className="md:col-span-7 flex flex-col">
            <label
              htmlFor="ocr-extracted-text"
              className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5"
            >
              {isScanning
                ? "Sedang mengekstrak teks..."
                : "Hasil Ekstraksi Teks (Dapat Disunting)"}
            </label>
            <textarea
              id="ocr-extracted-text"
              value={inputText}
              onChange={(e) => onChangeText(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={disabled}
              maxLength={5000}
              placeholder={
                isScanning
                  ? "Membaca baris karakter dari gambar..."
                  : "Teks hasil pemindaian akan muncul di sini dan bisa Anda rapikan sebelum diperiksa..."
              }
              className="flex-1 min-h-40 w-full p-3.5 rounded-lg bg-paper/70 border border-rule text-[15px] leading-relaxed text-ink placeholder:text-ink-faint focus:outline-none focus:border-ink resize-none transition-colors"
            />
          </div>
        </div>
      )}

      {scanError && (
        <div className="p-3 rounded-lg bg-vermilion/8 border border-vermilion/25 text-xs text-vermilion flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{scanError}</span>
        </div>
      )}
    </motion.div>
  );
}
