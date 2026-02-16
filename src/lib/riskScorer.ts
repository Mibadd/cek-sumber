import Sentiment from "sentiment";

const SENSATIONAL_WORDS = [
    "VIRAL", "MENGEJUTKAN", "TERUNGKAP", "BOCOR", "RAHASIA", "GEMPAR",
    "AZAB", "MENGERI", "BIADAB", "SEBARKAN", "VIRALKAN", "JANGAN DIHAPUS",
    "TOLONG DIBACA", "DARURAT", "BAHAYA", "AWAS", "WASPADA", "PEMBOHONGAN",
    "REVOLUSI", "LAWAN", "TUMBANGKAN"
];

const sentiment = new Sentiment();

// PERBAIKAN: Kamus diperlengkap dengan kata berimbuhan
const indoLanguage = {
    labels: {
        // Level 1: Kata Dasar Negatif
        'bohong': -5, 'palsu': -5, 'tipu': -5, 'hoax': -5,
        'bodoh': -4, 'goblok': -5, 'tolol': -5, 'dungu': -4, 'bego': -4,
        'jahat': -3, 'curang': -3, 'licik': -3, 'zalim': -4, 'kejam': -4,
        'sengsara': -3, 'miskin': -2, 'cekik': -3, 'rampok': -4, 'maling': -4,
        'ancam': -3, 'bunuh': -5, 'mati': -4, 'tewas': -4, 'hancur': -3,
        'iblis': -5, 'setan': -4, 'laknat': -5, 'antek': -4, 'rezim': -3,

        // Level 2: Kata Berimbuhan (PENTING! Karena library tidak otomatis)
        'menipu': -5, 'penipuan': -5, 'tertipu': -4,
        'membohongi': -5, 'kebohongan': -5,
        'membodohi': -4, 'pembodohan': -5,
        'menyengsarakan': -4, 'menindas': -4, 'penindasan': -4,
        'mengancam': -3, 'ancaman': -3,
        'membunuh': -5, 'pembunuhan': -5,

        // Level 3: Kata Positif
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

    console.log("--- MULAI ANALISA RISIKO (V2) ---");
    console.log("Teks Input:", text.substring(0, 50) + "...");

    let score = 0;
    const reasons: string[] = [];

    // 1. Analisis Sentimen
    const sentimentResult = sentiment.analyze(text, { language: 'id' });
    console.log("Skor Sentimen:", sentimentResult.score);

    // Logika Sentimen Diperketat
    if (sentimentResult.score < -2) {
        score += 30; // Naikkan hukuman jadi 30
        reasons.push(`Bahasa sangat provokatif/kasar (Sentimen: ${sentimentResult.score}).`);
    } else if (sentimentResult.score < 0) {
        score += 15;
        reasons.push("Nada tulisan negatif.");
    }

    // 2. Cek Kata Sensasional
    let sensationalCount = 0;
    const upperText = text.toUpperCase();
    SENSATIONAL_WORDS.forEach((word) => {
        if (upperText.includes(word)) sensationalCount++;
    });

    if (sensationalCount > 0) {
        const penalty = Math.min(sensationalCount * 15, 45);
        score += penalty;
        reasons.push(`Ditemukan kata sensasional: ${SENSATIONAL_WORDS.find(w => upperText.includes(w))}`);
    }

    // 3. Cek Konteks Uang
    if (/(donasi|transfer|rekening|bank|bantu biaya|sumbangan)/i.test(text)) {
        score += 20;
        reasons.push("Indikasi permintaan uang.");
    }

    // 4. Faktor Sumber (LOGIKA BARU)
    if (!sourcesFound) {
        score += 50;
        reasons.push("Tidak ada sumber valid ditemukan.");
    } else {
        // Jika ada sumber...
        if (relevantSourceCount < 2) {
            score += 10;
            reasons.push("Sumber referensi sedikit.");
        } else {
            // PERBAIKAN: Cek dulu sentimennya.
            // Jika sentimen negatif (kasar), JANGAN kasih bonus besar.
            if (sentimentResult.score < -1) {
                score -= 5; // Bonusnya kecil aja
                reasons.push("Ada berita terkait, tapi narasi Anda terdeteksi bias/kasar.");
            } else {
                score -= 30; // Bonus besar kalau bahasanya sopan
                reasons.push("Didukung oleh banyak sumber kredibel.");
            }
        }
    }

    // 5. Finalisasi
    score = Math.max(0, Math.min(100, score));

    let level: "rendah" | "sedang" | "tinggi" = "rendah";
    if (score >= 65) level = "tinggi"; // Batas tinggi diturunkan dikit
    else if (score >= 30) level = "sedang";

    // Safety Net
    if (reasons.length === 0) {
        reasons.push("Bahasa netral dan informatif.");
        reasons.push("Tidak ada indikasi manipulasi.");
    }

    console.log("HASIL -> Skor:", score, "| Level:", level);
    return { score, level, reasons };
}