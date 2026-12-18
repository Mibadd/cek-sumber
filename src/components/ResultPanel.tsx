"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, MessageCircle, RotateCcw } from "lucide-react";

export type RiskData = {
    level: string;
    score: number;
    reasons: string[];
};

export type SourceData = {
    url: string;
    category: string;
    domain: string;
    relevanceScore: number;
    title: string;
    snippet: string;
};

export type ResultData = {
    claim: string;
    risk: RiskData;
    sources: SourceData[];
    tips: string[];
};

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

const CATEGORIES: Record<string, { label: string; style: string }> = {
    factcheck: { label: "Pemeriksa fakta", style: "bg-stabilo text-tinta" },
    government: { label: "Situs pemerintah", style: "bg-emerald-100 text-aman" },
    news: { label: "Media berita", style: "bg-blue-100 text-kobalt-tua" },
    graylist: { label: "Blog atau media sosial", style: "bg-amber-100 text-waspada" },
    other: { label: "Situs lain", style: "bg-slate-100 text-redup" },
};

export default function ResultPanel({ data, onReset }: Props) {
    const [copied, setCopied] = useState<"ok" | "gagal" | null>(null);

    const verdict = VERDICTS[data.risk.level as keyof typeof VERDICTS] ?? VERDICTS.sedang;
    const score = Math.min(100, Math.max(0, data.risk.score));

    // Angka skor berjalan dari 0, seiring garisnya terisi
    const [shownScore, setShownScore] = useState(0);
    useEffect(() => {
        const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
        const start = performance.now();
        let frame = requestAnimationFrame(function tick(now) {
            const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
            setShownScore(Math.round(score * (1 - (1 - t) ** 3)));
            if (t < 1) frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [score]);

    const [filter, setFilter] = useState<string | null>(null);
    const categories = [...new Set(data.sources.map((s) => (s.category in CATEGORIES ? s.category : "other")))];
    const sources = filter
        ? data.sources.filter((s) => (s.category in CATEGORIES ? s.category : "other") === filter)
        : data.sources;

    const [checked, setChecked] = useState<string[]>([]);

    const shareText = () =>
        [
            `${verdict.icon} *Hasil Cek Fakta CekDulu*`,
            `📝 *Klaim:* "${data.claim}"`,
            `📊 *Status:* ${verdict.cap} (skor ${score}/100)`,
            `🔍 *Analisis:*\n${data.risk.reasons.map((r) => `- ${r}`).join("\n")}`,
            data.sources[0] ? `📰 *Sumber:* ${data.sources[0].url}` : "",
            `💡 *Saran:* ${data.tips[0]}`,
            "🔗 *Cek sendiri di:* https://cekdulu-psi.vercel.app/",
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

            <section aria-labelledby="judul-sumber">
                <h2 id="judul-sumber" className="font-display text-2xl font-bold">
                    Baca sumbernya
                </h2>

                {categories.length > 1 && (
                    <div role="group" aria-label="Saring sumber" className="mt-3 flex flex-wrap gap-2">
                        {[null, ...categories].map((key) => (
                            <button
                                key={key ?? "semua"}
                                type="button"
                                aria-pressed={filter === key}
                                onClick={() => setFilter(key)}
                                className="min-h-11 rounded-full border border-garis bg-white px-4 text-sm font-semibold hover:border-kobalt aria-pressed:border-kobalt aria-pressed:bg-kobalt aria-pressed:text-white"
                            >
                                {key ? CATEGORIES[key].label : "Semua"}{" "}
                                <span className="tabular-nums opacity-70">
                                    {key
                                        ? data.sources.filter((s) => (s.category in CATEGORIES ? s.category : "other") === key).length
                                        : data.sources.length}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {data.sources.length === 0 ? (
                    <p className="mt-3 rounded-2xl border border-dashed border-garis bg-white p-6 text-redup">
                        Belum ada sumber yang cocok. Coba tempel kalimat inti kabarnya saja, atau cari di
                        turnbackhoax.id.
                    </p>
                ) : (
                    <ul className="mt-3 divide-y divide-garis overflow-hidden rounded-2xl border border-garis bg-white">
                        {sources.map((s) => {
                            const category = CATEGORIES[s.category] ?? CATEGORIES.other;
                            return (
                                <li key={s.url}>
                                    <a href={s.url} target="_blank" rel="noreferrer" className="group block p-4 hover:bg-latar sm:p-5">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${category.style}`}>
                                                {category.label}
                                            </span>
                                            <span className="text-redup break-all">{s.domain}</span>
                                        </div>
                                        <h3 className="mt-2 flex items-start justify-between gap-3 font-bold leading-snug group-hover:text-kobalt group-hover:underline">
                                            <span className="line-clamp-2">{s.title}</span>
                                            <ExternalLink aria-label="Buka di tab baru" className="size-4 shrink-0" />
                                        </h3>
                                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-redup wrap-break-word">
                                            {s.snippet}
                                        </p>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>

            <section aria-labelledby="judul-langkah">
                <h2 id="judul-langkah" className="font-display text-2xl font-bold">
                    Sebelum membagikan, pastikan
                </h2>
                <p aria-live="polite" className="mt-1 text-redup">
                    {data.tips.length > 0 && checked.length === data.tips.length
                        ? "Semua sudah dipastikan. Sekarang keputusanmu lebih berdasar."
                        : `${checked.length} dari ${data.tips.length} sudah dipastikan.`}
                </p>
                <ul className="mt-3 space-y-2">
                    {data.tips.map((t) => (
                        <li key={t}>
                            <label className="flex cursor-pointer gap-3 rounded-xl border border-garis bg-white p-4 text-sm leading-relaxed has-checked:border-aman has-checked:bg-emerald-50">
                                <input
                                    type="checkbox"
                                    checked={checked.includes(t)}
                                    onChange={(e) =>
                                        setChecked((list) => (e.target.checked ? [...list, t] : list.filter((x) => x !== t)))
                                    }
                                    className="mt-0.5 size-5 shrink-0 accent-aman"
                                />
                                {t}
                            </label>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
