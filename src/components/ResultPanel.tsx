"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, RotateCcw } from "lucide-react";

import SourceList from "@/components/SourceList";
import TipChecklist from "@/components/TipChecklist";
import { useCountUp } from "@/hooks/useCountUp";
import { SITE_URL } from "@/lib/site";
import type { ResultData } from "@/types/result";

type Props = { data: ResultData; onReset: () => void };

const VERDICTS = {
    tinggi: {
        cap: "Risiko tinggi",
        saran: "Jangan diteruskan dulu.",
        text: "text-bahaya",
        bar: "bg-bahaya",
        bg: "bg-red-50",
        icon: "🔴",
    },
    sedang: {
        cap: "Risiko sedang",
        saran: "Periksa lagi sebelum membagikan.",
        text: "text-waspada",
        bar: "bg-amber-500",
        bg: "bg-amber-50",
        icon: "🟡",
    },
    rendah: {
        cap: "Risiko rendah",
        saran: "Tetap baca sumbernya sebelum membagikan.",
        text: "text-aman",
        bar: "bg-aman",
        bg: "bg-emerald-50",
        icon: "🟢",
    },
};

export default function ResultPanel({ data, onReset }: Props) {
    const [copied, setCopied] = useState<"ok" | "gagal" | null>(null);

    const verdict = VERDICTS[data.risk.level];
    const score = Math.min(100, Math.max(0, data.risk.score));

    const shownScore = useCountUp(score);

    const shareText = () =>
        [
            `${verdict.icon} *Hasil Cek Fakta CekDulu*`,
            `📝 *Klaim:* "${data.claim}"`,
            `📊 *Status:* ${verdict.cap} (skor ${score}/100)`,
            `🔍 *Analisis:*\n${data.risk.reasons.map((r) => `- ${r}`).join("\n")}`,
            data.sources[0] ? `📰 *Sumber:* ${data.sources[0].url}` : "",
            `💡 *Saran:* ${data.tips[0]}`,
            `🔗 *Cek sendiri di:* ${SITE_URL}/`,
        ]
            .filter(Boolean)
            .join("\n\n");

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareText());
            setCopied("ok");
        } catch {
            setCopied("gagal");
        }
        setTimeout(() => setCopied(null), 2500);
    };

    const actionStyle =
        "flex min-h-11 items-center justify-center gap-2 rounded-xl border border-tinta/15 bg-white px-4 text-sm font-bold hover:border-kobalt hover:text-kobalt";

    return (
        <div className="space-y-10">
            <section aria-labelledby="judul-vonis" className={`rounded-3xl p-5 sm:p-8 ${verdict.bg}`}>
                <h2
                    id="judul-vonis"
                    className={`cap inline-block rounded-xl border-4 border-double border-current px-4 py-2 font-display text-3xl font-extrabold sm:text-4xl ${verdict.text}`}
                >
                    {verdict.cap}
                </h2>
                <p className="mt-5 text-xl font-bold">{verdict.saran}</p>

                <div className="mt-4">
                    <div
                        role="meter"
                        aria-label="Skor risiko"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={score}
                        className="h-3 overflow-hidden rounded-full bg-white"
                    >
                        <div className={`h-full rounded-full ${verdict.bar}`} style={{ width: `${shownScore}%` }} />
                    </div>
                    <div className="mt-1.5 flex justify-between text-sm text-redup">
                        <span>Aman</span>
                        <span className="font-bold text-tinta">Skor {shownScore} dari 100</span>
                        <span>Berbahaya</span>
                    </div>
                </div>

                <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed">
                    {data.risk.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                    ))}
                </ul>

                <figure className="mt-6">
                    <figcaption className="mb-1.5 text-sm font-semibold text-redup">Klaim yang diperiksa</figcaption>
                    <blockquote className="rounded-2xl rounded-tl-sm bg-white p-4 leading-relaxed wrap-break-word">
                        {data.claim}
                    </blockquote>
                </figure>

                <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
                    <a
                        href={`https://wa.me/?text=${encodeURIComponent(shareText())}`}
                        target="_blank"
                        rel="noreferrer"
                        className={actionStyle}
                    >
                        <MessageCircle aria-hidden className="size-4" />
                        Kirim ke WhatsApp
                    </a>
                    <button type="button" onClick={handleCopy} className={actionStyle}>
                        {copied === "ok" ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                        <span aria-live="polite">
                            {copied === "ok" ? "Hasil tersalin" : copied === "gagal" ? "Gagal menyalin" : "Salin hasil"}
                        </span>
                    </button>
                    <button type="button" onClick={onReset} className={actionStyle}>
                        <RotateCcw aria-hidden className="size-4" />
                        Cek kabar lain
                    </button>
                </div>
            </section>

            <SourceList sources={data.sources} />
            <TipChecklist tips={data.tips} />
        </div>
    );
}
