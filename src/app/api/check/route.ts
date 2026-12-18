import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { runCheck } from "@/lib/pipeline";
import { checkRateLimit } from "@/lib/rateLimit";

const ReqSchema = z.object({
    input: z.string().min(5).max(5000),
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
        const body = await req.json();
        const parsed = ReqSchema.parse(body);

        const result = await runCheck(parsed.input);

        return NextResponse.json({
            id: `chk_${Date.now()}`,
            remainingLimit: rateLimit.remaining,
            ...result
        });

    } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        console.error("API Error:", msg); // Log error di server
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}