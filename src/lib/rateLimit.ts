// src/lib/rateLimit.ts

type RateLimitRecord = {
    count: number;
    lastReset: number;
};

// Kita simpan data di memori (RAM) server sementara
const trackers = new Map<string, RateLimitRecord>();

// Konfigurasi Batas
const WINDOW_SIZE_MS = 60 * 1000; // 60 detik
const MAX_REQUESTS = 5; // Maksimal 5 request per window

export function checkRateLimit(ip: string): { success: boolean; limit: number; remaining: number } {
    const now = Date.now();
    const record = trackers.get(ip) || { count: 0, lastReset: now };

    // Reset jika sudah lewat waktu window (misal sudah > 60 detik sejak reset terakhir)
    if (now - record.lastReset > WINDOW_SIZE_MS) {
        record.count = 0;
        record.lastReset = now;
    }

    // Cek apakah kuota habis
    if (record.count >= MAX_REQUESTS) {
        return {
            success: false,
            limit: MAX_REQUESTS,
            remaining: 0,
        };
    }

    // Tambah hitungan
    record.count += 1;
    trackers.set(ip, record);

    return {
        success: true,
        limit: MAX_REQUESTS,
        remaining: MAX_REQUESTS - record.count,
    };
}