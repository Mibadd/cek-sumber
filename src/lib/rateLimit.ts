import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// 1. Inisialisasi Redis Client
// Pastikan API Key ada, kalau tidak throw error biar kita sadar
if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    throw new Error("Redis credentials not found in environment variables");
}

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// 2. Buat Logika Rate Limit
// Sliding Window: Lebih adil daripada Fixed Window.
// Aturan: 5 request per 60 detik (1 menit).
const ratelimit = new Ratelimit({
    redis: redis,
    limiter: Ratelimit.slidingWindow(5, "60 s"),
    analytics: true, // Untuk melihat grafik penggunaan di dashboard Upstash
    prefix: "@upstash/ratelimit",
});

export async function checkRateLimit(identifier: string) {
    // Fungsi ini sekarang ASYNC (butuh await) karena menghubungi database luar
    const { success, limit, remaining, reset } = await ratelimit.limit(identifier);

    return {
        success,
        limit,
        remaining,
        reset
    };
}