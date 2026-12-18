import { GoogleGenerativeAI } from "@google/generative-ai";

// Pastikan API Key ada
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY belum diset di environment.");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export type RiskResult = {
    score: number;
    level: "rendah" | "sedang" | "tinggi";
    reasons: string[];
};

export async function analyzeRiskWithLLM(
    claim: string,
    sources: { title: string; snippet: string; url: string }[]
): Promise<RiskResult> {
    console.log("--- MEMULAI ANALISA NLI DENGAN GEMINI AI ---");

    // Model Flash: cepat dan murah
    const model = genAI.getGenerativeModel({
        model: "gemini-3.8-flash",
        generationConfig: {
            responseMimeType: "application/json", // PAKSA output berupa JSON
        }
    });

    // Susun data sumber menjadi teks agar bisa dibaca AI
    const sourceText = sources.length > 0
        ? sources.map((s, i) => `[Sumber ${i + 1}] Judul: ${s.title} | Snippet: ${s.snippet}`).join("\n")
        : "TIDAK ADA SUMBER YANG DITEMUKAN.";

    // PROMPT ENGINEERING: Instruksi tegas untuk AI
    const prompt = `
Anda adalah Sistem Pemeriksa Fakta (Fact-Checker) profesional. 
Tugas Anda adalah melakukan Natural Language Inference (NLI) untuk mengevaluasi sebuah klaim berdasarkan sumber berita yang diberikan.

KLAIM USER:
"${claim}"

SUMBER BERITA DARI INTERNET (Tavily):
${sourceText}

INSTRUKSI ANALISIS:
1. Bandingkan KLAIM dengan SUMBER BERITA.
2. Apakah sumber berita MENDUKUNG, MEMBANTAH, atau TIDAK RELEVAN dengan klaim?
3. Jika klaim adalah hoaks dan sumber membantahnya, berarti klaim ini BERBAHAYA (Skor Tinggi).
4. Jika klaim adalah artikel klarifikasi ("Cek Fakta: Hoaks Bansos...") dan sumber mendukung klarifikasi tersebut, berarti klaim ini AMAN (Skor Rendah).
5. Jika tidak ada sumber, beri skor tinggi karena informasi tidak dapat diverifikasi.

OUTPUT HARUS DALAM FORMAT JSON BERIKUT:
{
  "score": <angka 0-100. 0=Aman/Fakta, 100=Bahaya/Hoaks Murni>,
  "level": <"rendah" atau "sedang" atau "tinggi">,
  "reasons": [
    "<Beri 1-2 kalimat alasan kuat berdasarkan analisis komparasi Anda>"
  ]
}
`;

    try {
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        // Parse hasil JSON dari AI
        const parsedData = JSON.parse(responseText) as RiskResult;

        console.log(">> HASIL ANALISA LLM:", parsedData);

        return {
            score: parsedData.score,
            level: parsedData.level,
            reasons: parsedData.reasons,
        };

    } catch (error) {
        console.error("Gagal melakukan analisa LLM:", error);
        // Fallback jika API AI sedang down/error
        return {
            score: 50,
            level: "sedang",
            reasons: ["Sistem AI gagal memproses analisis. Harap cek informasi ini secara manual."],
        };
    }
}