import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Inisialisasi Redis jika kredensial tersedia
const redis =
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
        ? new Redis({
            url: process.env.UPSTASH_REDIS_REST_URL,
            token: process.env.UPSTASH_REDIS_REST_TOKEN,
        })
        : null;

// Buat rate limiter jika Redis aktif
const ratelimit = redis
    ? new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(5, "60 s"),
        analytics: true,
        prefix: "@upstash/ratelimit",
    })
    : null;

export async function checkRateLimit(identifier: string) {
    // Jika Redis belum dikonfigurasi, izinkan request
    if (!ratelimit) {
        console.warn("⚠️ Rate Limit tidak aktif (Redis belum diset)");
        return {
            success: true,
            limit: 10,
            remaining: 10,
            reset: Date.now(),
        };
    }

    try {
        const { success, limit, remaining, reset } =
            await ratelimit.limit(identifier);

        return { success, limit, remaining, reset };
    } catch (error) {
        // Fallback jika Redis error
        console.error("Redis Error:", error);

        return {
            success: true,
            limit: 5,
            remaining: 5,
            reset: Date.now(),
        };
    }
}