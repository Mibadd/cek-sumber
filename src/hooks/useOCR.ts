import { useState } from "react";
import Tesseract from "tesseract.js";

export function useOCR() {
    const [isScanning, setIsScanning] = useState(false);
    const [scanError, setScanError] = useState("");
    const [progress, setProgress] = useState(0);

    const scanImage = async (file: File): Promise<string | null> => {
        setIsScanning(true);
        setScanError("");
        setProgress(0);

        try {
            // Validasi tipe file
            if (!file.type.startsWith("image/")) {
                throw new Error("File harus berupa gambar (JPG/PNG).");
            }

            // Proses OCR
            const { data: { text } } = await Tesseract.recognize(
                file,
                'ind', // Bahasa Indonesia
                {
                    logger: (m) => {
                        if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100));
                    }
                }
            );

            if (!text.trim()) {
                throw new Error("Tidak dapat membaca teks pada gambar ini.");
            }

            // Bersihkan hasil scan (hapus baris baru berlebih)
            const cleanText = text.replace(/\n\s*\n/g, '\n').trim();
            return cleanText;

        } catch (err: unknown) {
            console.error("OCR Error:", err);

            // Validasi tipe error dengan aman
            if (err instanceof Error) {
                setScanError(err.message);
            } else {
                setScanError("Gagal memproses gambar.");
            }

            return null;
        } finally {
            setIsScanning(false);
        }
    };

    return { scanImage, isScanning, progress, scanError };
}