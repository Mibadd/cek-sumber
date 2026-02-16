import Sentiment from "sentiment";

// Kata Sensasional (Pemicu Emosi)
const SENSATIONAL_WORDS = [
    "VIRAL", "MENGEJUTKAN", "TERUNGKAP", "BOCOR", "RAHASIA", "GEMPAR",
    "AZAB", "MENGERI", "BIADAB", "SEBARKAN", "VIRALKAN", "JANGAN DIHAPUS",
    "TOLONG DIBACA", "DARURAT", "BAHAYA", "AWAS", "WASPADA", "PEMBOHONGAN",
    "REVOLUSI", "LAWAN", "TUMBANGKAN", "INDIGO", "RAMALAN"
];

// Kata Kunci Penanda "Artikel Cek Fakta" (Penyelamat)
const DEBUNK_MARKERS = [
    "cek fakta", "tidak benar", "keliru", "salah", "disinformasi",
    "misinformasi", "hoaks", "hoax", "faktanya", "penjelasan",
    "klarifikasi", "bantahan", "manipulasi konten", "konteks yang salah"
];

const sentiment = new Sentiment();

const indoLanguage = {
    labels: {
        // Negatif
        'bohong': -5, 'palsu': -5, 'tipu': -5, 'hoax': -5,
        'bodoh': -4, 'goblok': -5, 'tolol': -5, 'dungu': -4, 'bego': -4,
        'jahat': -3, 'curang': -3, 'zalim': -4, 'kejam': -4,
        'sengsara': -3, 'miskin': -2, 'cekik': -3, 'rampok': -4, 'maling': -4,
        'ancam': -3, 'bunuh': -5, 'mati': -4, 'tewas': -4, 'hancur': -3,
        'iblis': -5, 'setan': -4, 'laknat': -5, 'antek': -4, 'rezim': -3,

        // Kata Berimbuhan
        'menipu': -5, 'penipuan': -5, 'tertipu': -4,
        'membohongi': -5, 'kebohongan': -5,
        'membodohi': -4, 'pembodohan': -5,
        'menyengsarakan': -4, 'menindas': -4, 'penindasan': -4,
        'mengancam': -3, 'ancaman': -3,
        'membunuh': -5, 'pembunuhan': -5,

        // Positif
        'resmi': 2, 'fakta': 3, 'benar': 2, 'valid': 3,
        'klarifikasi': 2, 'bantahan': 2, 'konfirmasi': 2,
        'penelitian': 2, 'studi': 1, 'tercatat': 1
    }
};

sentiment.registerLanguage('id', indoLanguage);

export type RiskResult = {
    score: number;
    level: "rendah" | "sedang" | "tinggi";
    reasons: string[];
};

export function calculateRiskScore(
    text: string,
    sourcesFound: boolean,
    relevantSourceCount: number
): RiskResult {

    console.log("--- ANALISA KONTEKS & RISIKO ---");
    const lowerText = text.toLowerCase();
    let score = 0;
    const reasons: string[] = [];

    // --- 0. CEK FASE DEBUNKING (Fitur Baru) ---
    // Apakah kalimat ini terlihat seperti judul artikel Cek Fakta?
    // Contoh: "Cek Fakta: Tidak Benar Jokowi Bagikan Sepeda..."

    const isDebunkingStyle = DEBUNK_MARKERS.some(marker => {
        // Cek apakah marker muncul di AWAL kalimat (paling umum di judul berita)
        // Atau ada format "[SALAH]" / "[HOAKS]"
        return lowerText.startsWith(marker) ||
            lowerText.includes(`[${marker}`) ||
            lowerText.includes(`${marker}:`) ||
            lowerText.includes(`-${marker}`);
    });

    if (isDebunkingStyle) {
        console.log(">> TERDETEKSI GAYA BAHASA CEK FAKTA/KLARIFIKASI");
        score -= 30; // Langsung beri diskon besar
        reasons.push("Format kalimat menyerupai judul artikel klarifikasi/cek fakta.");
    }

    // --- 1. Analisis Sentimen ---
    const sentimentResult = sentiment.analyze(text, { language: 'id' });
    console.log("Skor Sentimen:", sentimentResult.score);

    if (sentimentResult.score < -2) {
        // Jika terdeteksi gaya debunking, hukuman sentimen dikurangi (karena dia sedang mengutip hoax orang lain)
        const penalty = isDebunkingStyle ? 10 : 30;
        score += penalty;

        if (!isDebunkingStyle) {
            reasons.push(`Bahasa sangat provokatif/kasar (Sentimen: ${sentimentResult.score}).`);
        }
    } else if (sentimentResult.score < 0) {
        score += 10;
        reasons.push("Nada tulisan negatif.");
    }

    // --- 2. Cek Kata Sensasional ---
    let sensationalCount = 0;
    const upperText = text.toUpperCase();
    SENSATIONAL_WORDS.forEach((word) => {
        if (upperText.includes(word)) sensationalCount++;
    });

    if (sensationalCount > 0) {
        // Jika gaya debunking, abaikan kata "HOAX" atau "PEMBOHONGAN" karena itu konteksnya meluruskan
        if (isDebunkingStyle && (upperText.includes("HOAX") || upperText.includes("PEMBOHONGAN"))) {
            sensationalCount = Math.max(0, sensationalCount - 1);
        }

        if (sensationalCount > 0) {
            const penalty = Math.min(sensationalCount * 15, 45);
            score += penalty;
            reasons.push(`Ditemukan kata sensasional/clickbait.`);
        }
    }

    // --- 3. Cek Konteks Uang ---
    if (/(donasi|transfer|rekening|bank|bantu biaya|sumbangan)/i.test(text)) {
        score += 20;
        reasons.push("Indikasi permintaan uang/donasi.");
    }

    // --- 4. Faktor Sumber ---
    if (!sourcesFound) {
        score += 50;
        reasons.push("Tidak ada sumber valid ditemukan.");
    } else {
        if (relevantSourceCount < 2) {
            score += 10;
            reasons.push("Sumber referensi sedikit.");
        } else {
            // Jika gaya debunking + ada sumber = SANGAT AMAN
            if (isDebunkingStyle) {
                score -= 50; // Super Safe
                reasons.push("Validasi kuat: Artikel Cek Fakta didukung sumber kredibel.");
            } else if (sentimentResult.score < -1) {
                score -= 5;
                reasons.push("Ada berita terkait, tapi narasi Anda terdeteksi bias.");
            } else {
                score -= 30;
                reasons.push("Didukung oleh banyak sumber kredibel.");
            }
        }
    }

    // --- 5. Finalisasi ---
    score = Math.max(0, Math.min(100, score));

    let level: "rendah" | "sedang" | "tinggi" = "rendah";
    if (score >= 65) level = "tinggi";
    else if (score >= 30) level = "sedang";

    // Safety Net
    if (reasons.length === 0) {
        reasons.push("Bahasa netral dan informatif.");
        reasons.push("Tidak ada indikasi manipulasi konten.");
    }

    console.log("HASIL -> Skor:", score, "| Level:", level);
    return { score, level, reasons };
}