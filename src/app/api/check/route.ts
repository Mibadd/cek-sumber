import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { runCheck } from "@/lib/pipeline";
import { checkRateLimit } from "@/lib/rateLimit";
import { MAX_CHARS, MIN_CHARS } from "@/lib/limits";

const ReqSchema = z.object({
    input: z.string().min(MIN_CHARS).max(MAX_CHARS),
    locale: z.string().optional()
});

export async function POST(req: Request) {
    try {
        // 1. Ambil IP Address User
        const headersList = await headers();
        // x-forwarded-for biasanya berisi: "client_ip, proxy_ip, ..." -> ambil yang pertama
        const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown_ip";

        // 2. Cek Rate Limit (Sekarang pakai AWAIT karena koneksi ke Redis)
        const rateLimit = await checkRateLimit(ip);

        // Jika gagal (kuota habis)
        if (!rateLimit.success) {
            return NextResponse.json(
                {
                    error: "Terlalu banyak permintaan. Mohon tunggu 1 menit sebelum mencoba lagi."
                },
                {
                    status: 429,
                    headers: {
                        "X-RateLimit-Limit": rateLimit.limit.toString(),
                        "X-RateLimit-Remaining": rateLimit.remaining.toString(),
                        "X-RateLimit-Reset": rateLimit.reset.toString()
                    }
                }
            );
        }

        // 3. Proses Request (Jika lolos security)
        const parsed = ReqSchema.safeParse(await req.json().catch(() => null));
        if (!parsed.success) {
            return NextResponse.json({ error: "Input tidak valid." }, { status: 400 });
        }

        const result = await runCheck(parsed.data.input);

        return NextResponse.json({
            id: `chk_${Date.now()}`,
            remainingLimit: rateLimit.remaining,
            ...result
        });

    } catch (e: unknown) {
        // Rincian galat hanya untuk log server, tidak dikirim ke pemanggil
        console.error("API Error:", e);
        return NextResponse.json({ error: "Pengecekan gagal diproses." }, { status: 502 });
    }
}
