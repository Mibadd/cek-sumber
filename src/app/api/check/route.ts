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
        // Ambil IP user untuk rate limiting
        const headersList = await headers();
        const ip = headersList.get("x-forwarded-for")?.split(",")[0] || "unknown_ip";

        // Cek batas request
        const rateLimit = await checkRateLimit(ip);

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

        // Validasi input request
        const body = await req.json();
        const parsed = ReqSchema.parse(body);

        // Jalankan pipeline pengecekan
        const result = await runCheck(parsed.input);

        return NextResponse.json({
            id: `chk_${Date.now()}`,
            remainingLimit: rateLimit.remaining,
            ...result
        });

    } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        console.error("API Error:", msg);
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}