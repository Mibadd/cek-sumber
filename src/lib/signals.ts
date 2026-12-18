// Ciri penulisan yang sering muncul di pesan berantai. Diperiksa di perangkat
// pengguna saat mengetik, jadi tidak memakai kuota API dan bukan vonis.
export type Signal = { id: string; label: string; found: string; why: string };

const RULES: { id: string; label: string; pattern: RegExp; why: string }[] = [
    {
        id: "sebar",
        label: "Minta disebarkan",
        pattern: /\b(sebarkan|viralkan|bagikan ke|teruskan ke|share ke)\b/i,
        why: "Info resmi jarang meminta kamu meneruskannya.",
    },
    {
        id: "desak",
        label: "Mendesak",
        pattern: /\b(segera|sekarang juga|buruan|sebelum (?:ditutup|terlambat|dihapus)|jangan sampai)\b/i,
        why: "Rasa terburu-buru membuat orang lupa memeriksa.",
    },
    {
        id: "uang",
        label: "Iming-iming uang atau hadiah",
        pattern: /\b(?:bansos|hadiah|gratis|bantuan dana|rp\s?\d[\d.,]*(?:\s?(?:ribu|juta|miliar)\b)?)/i,
        why: "Sering dipakai untuk memancing data pribadimu.",
    },
    {
        id: "pasti",
        label: "Klaim terlalu pasti",
        pattern: /\b(?:terbukti|dijamin|pasti|ampuh|menyembuhkan)\b|\b100\s?%/i,
        why: "Cari siapa yang membuktikan dan di mana hasilnya.",
    },
    {
        id: "rahasia",
        label: "Mengaku dirahasiakan",
        pattern: /\b(?:dirahasiakan|merahasiakan(?:nya)?|disembunyikan|ditutup-tutupi)\b/i,
        why: "Dalih agar kamu tidak mencari sumber lain.",
    },
    {
        id: "kapital",
        label: "Huruf besar semua",
        pattern: /\b[A-Z]{3,}(?:\s+[A-Z]{3,})+\b/,
        why: "Dipakai untuk memancing emosi.",
    },
    {
        id: "seru",
        label: "Tanda seru berlebihan",
        pattern: /!{2,}|\?!/,
        why: "Berita resmi ditulis dengan nada tenang.",
    },
];

export function findSignals(text: string): Signal[] {
    return RULES.flatMap(({ pattern, ...rule }) => {
        const match = text.match(pattern);
        return match ? [{ ...rule, found: match[0] }] : [];
    });
}
