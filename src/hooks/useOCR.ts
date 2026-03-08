import { useState } from "react";
import Tesseract from "tesseract.js";

export function useOCR() {
    const [isScanning, setIsScanning] = useState(false);
    const [scanError, setScanError] = useState("");

    const scanImage = async (file: File): Promise<string | null> => {
        setIsScanning(true);
        setScanError("");

        try {
            // Validasi file gambar
            if (!file.type.startsWith("image/")) {
                throw new Error("File harus berupa gambar (JPG/PNG).");
            }

            // Jalankan OCR
            const {
                data: { text },
            } = await Tesseract.recognize(file, "ind", {
                logger: (m) => console.log(m),
            });

            if (!text.trim()) {
                throw new Error("Tidak dapat membaca teks pada gambar ini.");
            }

            // Bersihkan hasil OCR
            const cleanText = text.replace(/\n\s*\n/g, "\n").trim();
            return cleanText;
        } catch (err: unknown) {
            console.error("OCR Error:", err);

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

    return { scanImage, isScanning, scanError };
}