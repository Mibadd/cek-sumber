import { useState, useEffect, useCallback } from "react";
import Tesseract from "tesseract.js";
import type { OCRController } from "@/types/factCheck";

const OCR_STATUS_LABELS: Record<string, string> = {
  "loading tesseract core": "Memuat mesin pembaca teks...",
  "initializing tesseract": "Menyiapkan modul OCR...",
  "loading language traineddata": "Memuat kamus Bahasa Indonesia...",
  "initializing api": "Mengkalibrasi pengenalan karakter...",
  "recognizing text": "Memindai baris teks dari gambar...",
};

function translateOcrStatus(status: string): string {
  return OCR_STATUS_LABELS[status] ?? "Memproses tangkapan layar...";
}

function computeOcrProgress(status: string, rawProgress: number): number {
  const scaled =
    status === "recognizing text"
      ? 35 + rawProgress * 65
      : 8 + rawProgress * 25;
  return Math.min(99, Math.round(scaled));
}

export function useOCR(): OCRController {
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearPreview = useCallback(() => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setFileName(null);
    setScanError("");
    setProgress(0);
    setStatusText("");
  }, []);

  const scanImage = useCallback(async (file: File): Promise<string | null> => {
    setScanError("");

    if (!file.type.startsWith("image/")) {
      setScanError("Berkas harus berupa gambar (JPG, PNG, atau WEBP).");
      return null;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });
    setFileName(file.name || "tangkapan-layar.png");
    setIsScanning(true);
    setProgress(6);
    setStatusText("Menyiapkan gambar untuk pemindaian...");

    try {
      const {
        data: { text },
      } = await Tesseract.recognize(file, "ind", {
        logger: (m) => {
          if (m.status) {
            setStatusText(translateOcrStatus(m.status));
          }
          if (typeof m.progress === "number") {
            const pct = computeOcrProgress(m.status ?? "", m.progress);
            setProgress((prev) => Math.max(prev, pct));
          }
        },
      });

      const cleanText = text.replace(/\n\s*\n/g, "\n").trim();
      if (!cleanText) {
        throw new Error(
          "Teks tidak terbaca pada gambar ini. Pastikan resolusi cukup jelas dan kontras teks terbaca."
        );
      }

      setProgress(100);
      setStatusText("Ekstraksi teks selesai");
      return cleanText;
    } catch (err: unknown) {
      setScanError(
        err instanceof Error ? err.message : "Gagal memproses gambar."
      );
      return null;
    } finally {
      setIsScanning(false);
    }
  }, []);

  return {
    scanImage,
    isScanning,
    scanError,
    progress,
    statusText,
    previewUrl,
    fileName,
    clearPreview,
  };
}
