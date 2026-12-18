# CekDulu

Cek kabar sebelum diteruskan. Tempel pesan, tautan, atau screenshot, lalu CekDulu mencari sumber pembanding dan menilai seberapa berisiko kabar itu.

## Fitur

- Penanda ciri pesan berantai saat mengetik (berjalan di browser)
- Baca teks dari screenshot (Tesseract.js)
- Pencarian sumber (Tavily) dan penilaian risiko (Google Gemini)
- Saringan sumber, daftar periksa, dan riwayat lokal

## Menjalankan

```bash
npm install
npm run dev
```

Buat berkas `.env.local`:

| Variabel | Wajib | Kegunaan |
| --- | --- | --- |
| `GEMINI_API_KEY` | ya | Penilaian risiko |
| `TAVILY_API_KEY` | ya | Pencarian sumber |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | tidak | Pembatas permintaan; tanpa ini tidak ada batas |
| `NEXT_PUBLIC_BASE_URL` | tidak | Alamat situs untuk metadata |

Hasil dibuat otomatis dan bisa keliru.
