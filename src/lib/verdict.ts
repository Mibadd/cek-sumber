import type { ResultData, RiskTone } from "@/types/factCheck";

export interface VerdictPresentation {
  tone: RiskTone;
  stamp: string;
  headline: string;
  subline: string;
  strokeHex: string;
  badgeClass: string;
  dotClass: string;
  stampClass: string;
  topBarClass: string;
  shareIcon: string;
}

export function resolveRiskTone(level?: string): RiskTone {
  const normalized = level?.trim().toLowerCase();
  if (normalized === "tinggi") return "high";
  if (normalized === "sedang") return "medium";
  return "low";
}

const VERDICT_STYLES: Record<RiskTone, VerdictPresentation> = {
  high: {
    tone: "high",
    stamp: "INDIKASI HOAKS",
    headline: "Risiko Tinggi — Informasi Tidak Terkonfirmasi / Dibantah",
    subline:
      "Klaim menunjukkan indikasi kuat ketidaksesuaian dengan sumber rujukan atau tidak memiliki dukungan referensi yang dapat dipertanggungjawabkan.",
    strokeHex: "#C83E2B",
    badgeClass: "bg-vermilion/10 border-vermilion/30 text-vermilion",
    dotClass: "bg-vermilion",
    stampClass: "border-vermilion text-vermilion bg-vermilion/5",
    topBarClass: "bg-vermilion",
    shareIcon: "🔴",
  },
  medium: {
    tone: "medium",
    stamp: "PERLU KONTEKS",
    headline: "Risiko Sedang — Membutuhkan Verifikasi Lanjutan",
    subline:
      "Sebagian unsur klaim memerlukan konteks tambahan, tanggal publikasi, atau pembandingan langsung dengan rilis resmi terkait.",
    strokeHex: "#B4690E",
    badgeClass: "bg-ochre/10 border-ochre/30 text-ochre",
    dotClass: "bg-ochre",
    stampClass: "border-ochre text-ochre bg-ochre/5",
    topBarClass: "bg-ochre",
    shareIcon: "🟡",
  },
  low: {
    tone: "low",
    stamp: "CENDERUNG AMAN",
    headline: "Risiko Rendah — Selaras dengan Referensi Kredibel",
    subline:
      "Klaim selaras dengan pemberitaan atau klarifikasi dari kanal pemeriksa fakta, instansi resmi, maupun media arus utama.",
    strokeHex: "#196F4E",
    badgeClass: "bg-forest/10 border-forest/30 text-forest",
    dotClass: "bg-forest",
    stampClass: "border-forest text-forest bg-forest/5",
    topBarClass: "bg-forest",
    shareIcon: "🟢",
  },
};

export function getVerdictPresentation(level?: string): VerdictPresentation {
  return VERDICT_STYLES[resolveRiskTone(level)];
}

export function formatShareSummary(data: ResultData): string {
  const verdict = getVerdictPresentation(data.risk.level);
  const reasons = data.risk.reasons.map((r) => `• ${r}`).join("\n");
  const primaryTip =
    data.tips[0] || "Bandingkan minimal dua sumber kredibel sebelum membagikan.";

  return [
    `${verdict.shareIcon} *Laporan Verifikasi CekDulu* ${verdict.shareIcon}`,
    "",
    `📝 *Inti Klaim:* "${data.claim}"`,
    `📊 *Status:* ${data.risk.level.toUpperCase()} (Skor Risiko: ${data.risk.score}/100)`,
    "",
    "🔍 *Temuan Analisis:*",
    reasons,
    "",
    "💡 *Saran Verifikasi:*",
    primaryTip,
    "",
    "🔗 *Periksa mandiri di:* https://cekdulu-psi.vercel.app/",
  ].join("\n");
}
