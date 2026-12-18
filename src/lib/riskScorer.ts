import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

// Jawaban model tidak dipercaya begitu saja: bentuknya harus cocok
const RiskSchema = z.object({
    score: z.number().min(0).max(100),
    level: z.enum(["rendah", "sedang", "tinggi"]),
    reasons: z.array(z.string()).min(1),
});

export type RiskResult = z.infer<typeof RiskSchema>;

// Model kedua dipakai bila yang pertama sedang penuh atau gagal
const MODELS = ["gemini-3.8-flash", "gemini-3.6-flash"];

export async function analyzeRiskWithLLM(
    claim: string,
    sources: { title: string; snippet: string; url: string }[]
): Promise<RiskResult> {
    // Dicek saat dipakai, bukan saat impor, supaya build tidak butuh kunci
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY belum diset di environment.");

    const genAI = new GoogleGenerativeAI(apiKey);

    // Susun data sumber menjadi teks agar bisa dibaca AI
    const sourceText = sources.length > 0
        ? sources.map((s, i) => `[Sumber ${i + 1}] Judul: ${s.title} | Snippet: ${s.snippet}`).join("\n")
        : "TIDAK ADA SUMBER YANG DITEMUKAN.";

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

    // Kegagalan dibiarkan naik: lebih baik tampil galat daripada skor karangan
    let lastError: unknown;
    for (const name of MODELS) {
        try {
            const model = genAI.getGenerativeModel(
                { model: name, generationConfig: { responseMimeType: "application/json" } },
                { timeout: 25_000 }
            );
            const result = await model.generateContent(prompt);
            return RiskSchema.parse(JSON.parse(result.response.text()));
        } catch (error) {
            console.warn(`Model ${name} gagal:`, error);
            lastError = error;
        }
    }
    throw lastError;
}
