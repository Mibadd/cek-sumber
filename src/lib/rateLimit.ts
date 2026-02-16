import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// 1. Inisialisasi Redis Secara Aman (Safe Initialization)
// Jangan throw error di sini! Cukup cek apakah kuncinya ada.
const redis = (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN)
    ? new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
    : null; // Jika tidak ada kunci, isi null dulu.

// 2. Buat Rate Limiter (Hanya jika redis berhasil dibuat)
const ratelimit = redis
    ? new Ratelimit({
        redis: redis,
        limiter: Ratelimit.slidingWindow(5, "60 s"),
        analytics: true,
        prefix: "@upstash/ratelimit",
    })
    : null;

export async function checkRateLimit(identifier: string) {
    // 3. Pengecekan Runtime (Saat User Request)

    // Skenario A: Redis belum disetting (Misal saat Build atau Lupa pasang Env Var)
    // Solusi: "Fail Open" -> Izinkan user lewat (daripada aplikasi crash)
    if (!ratelimit) {
        console.warn("⚠️ PERINGATAN: Rate Limit tidak aktif karena kredensial Redis belum diset.");
        return {
            success: true, // Biarkan lolos
            limit: 10,
            remaining: 10,
            reset: Date.now()
        };
    }

    try {
        // Skenario B: Normal
        const { success, limit, remaining, reset } = await ratelimit.limit(identifier);
        return { success, limit, remaining, reset };
    } catch (error) {
        // Skenario C: Redis Down / Error Koneksi
        console.error("Redis Error:", error);
        // Tetap izinkan user lewat agar layanan tidak mati total
        return { success: true, limit: 5, remaining: 5, reset: Date.now() };
    }
}