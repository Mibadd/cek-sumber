import { NextResponse } from "next/server";
import { z } from "zod";
import { runCheck } from "@/lib/pipeline";

const ReqSchema = z.object({
    input: z.string().min(5).max(5000),
    locale: z.string().optional()
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const parsed = ReqSchema.parse(body);

        const result = await runCheck(parsed.input);

        return NextResponse.json({
            id: `chk_${Date.now()}`,
            ...result
        });
    } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}
