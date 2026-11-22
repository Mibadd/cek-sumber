import sensationalWords from "@/config/sensationalWords.json";
import { classifyDomain, extractUrlParts } from "@/lib/domainCatalog";
import type { DomainPrecheck } from "@/types/factCheck";

const EXTRA_FORWARD_CUES = [
  "DITERUSKAN BERKALI-KALI",
  "TOLONG SEBARKAN",
  "INFO A1",
  "HATI-HATI",
  "BREAKING",
  "GEMPAR",
  "HEBOH",
  "BONGKAR",
  "TERBONGKAR",
  "SEBELUM DIHAPUS",
] as const;

export const TRIGGER_PHRASES: readonly string[] = Array.from(
  new Set([
    ...(sensationalWords as string[]).map((w) => w.toUpperCase()),
    ...EXTRA_FORWARD_CUES,
  ])
);

export interface PreScanAnalysis {
  inputType: "empty" | "url" | "text";
  charCount: number;
  wordCount: number;
  readiness: "empty" | "short" | "ready";
  domainInfo: DomainPrecheck | null;
  sensationalMatches: string[];
  hasExcessiveCaps: boolean;
  hasUrgentPunctuation: boolean;
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export interface SampleCase {
  id: string;
  tag: string;
  title: string;
  content: string;
}

const URL_REGEX =
  /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .\-?=&%#]*)*\/?$/i;
const MIN_CLAIM_CHARS = 5;
const MIN_CAPS_SAMPLE_CHARS = 20;
const EXCESSIVE_CAPS_THRESHOLD = 0.48;

export function isSingleUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes("\n") || trimmed.includes(" ")) return false;
  return URL_REGEX.test(trimmed);
}

export function findSensationalMatches(text: string): string[] {
  const upper = text.toUpperCase();
  return TRIGGER_PHRASES.filter((phrase) => upper.includes(phrase));
}

export function analyzeInputLive(raw: string): PreScanAnalysis {
  const trimmed = raw.trim();
  const charCount = trimmed.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;

  if (!trimmed) {
    return {
      inputType: "empty",
      charCount: 0,
      wordCount: 0,
      readiness: "empty",
      domainInfo: null,
      sensationalMatches: [],
      hasExcessiveCaps: false,
      hasUrgentPunctuation: false,
    };
  }

  const urlMode = isSingleUrl(trimmed);
  const urlCandidate = urlMode
    ? trimmed
    : trimmed.match(/https?:\/\/[^\s]+/i)?.[0] ?? null;

  const parts = urlCandidate ? extractUrlParts(urlCandidate) : null;
  const domainInfo = parts ? classifyDomain(parts.domain, parts.pathname) : null;

  const letters = trimmed.replace(/[^a-zA-Z]/g, "");
  const upperLetters = trimmed.replace(/[^A-Z]/g, "");
  const capsRatio =
    letters.length >= MIN_CAPS_SAMPLE_CHARS
      ? upperLetters.length / letters.length
      : 0;

  return {
    inputType: urlMode ? "url" : "text",
    charCount,
    wordCount,
    readiness: charCount >= MIN_CLAIM_CHARS ? "ready" : "short",
    domainInfo,
    sensationalMatches: findSensationalMatches(trimmed),
    hasExcessiveCaps: capsRatio >= EXCESSIVE_CAPS_THRESHOLD,
    hasUrgentPunctuation: /(!{2,}|\?{2,}|!\?|\?!)/.test(trimmed),
  };
}

export function splitTextByTriggers(text: string): HighlightSegment[] {
  const matches = findSensationalMatches(text);
  if (matches.length === 0) {
    return [{ text, highlighted: false }];
  }

  const escaped = [...matches]
    .sort((a, b) => b.length - a.length)
    .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");

  return text
    .split(regex)
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: matches.some((m) => m.toUpperCase() === part.toUpperCase()),
    }));
}

export const SAMPLE_CASES: readonly SampleCase[] = [
  {
    id: "hoax-bansos",
    tag: "Pesan Berantai",
    title: "Tautan pendaftaran bansos tunai",
    content:
      "VIRAL!! SEBARKAN SEKARANG! Pemerintah resmi membagikan bantuan tunai Rp2.500.000 bagi seluruh pemilik KTP tanpa syarat, wajib daftar lewat tautan pesan ini sebelum ditutup malam ini!",
  },
  {
    id: "kesehatan-es",
    tag: "Klaim Kesehatan",
    title: "Minum air es setelah makan",
    content:
      "Hati-hati! Minum air es setelah makan terbukti menyebabkan minyak makanan membeku di usus dan memicu kanker secara langsung. Tolong sebarkan ke grup keluarga.",
  },
  {
    id: "klarifikasi-bmkg",
    tag: "Klarifikasi Resmi",
    title: "Cek fakta isu gempa megathrust",
    content:
      "BMKG menegaskan bahwa informasi mengenai tanggal pasti terjadinya gempa bumi megathrust di Pulau Jawa adalah tidak benar karena hingga saat ini gempa belum dapat diprediksi waktunya.",
  },
];
