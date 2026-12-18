"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ClipboardPaste, Forward, ImageUp, Loader2, Search, X } from "lucide-react";
import Header from "@/components/Header";
import HistoryList from "@/components/HistoryList";
import ResultPanel from "@/components/ResultPanel";
import SignalList from "@/components/SignalList";
import { useCheckFact } from "@/hooks/useCheckFact";
import { useOCR } from "@/hooks/useOCR";

// Batas yang sama dengan validasi di /api/check
const MIN_CHARS = 5;
const MAX_CHARS = 5000;

const EXAMPLES = [
    "Pemerintah membagikan bansos Rp2 juta untuk semua warga, segera daftar lewat tautan ini sebelum ditutup!",
    "Rebusan daun ini terbukti menyembuhkan diabetes dalam 3 hari, dokter merahasiakannya. Sebarkan!",
    "BMKG memastikan gempa besar akan terjadi malam ini, warga diminta segera mengungsi.",
];

const STEPS = [
    ["Tempel kabarnya", "Teks pesan, tautan berita, atau screenshot."],
    ["Kami cari pembandingnya", "Dari pemeriksa fakta, situs pemerintah, dan media berita."],
    ["Kamu yang memutuskan", "Baca skor, alasan, dan sumbernya sebelum membagikan."],
];

export default function Home() {
    const [inputText, setInputText] = useState("");
    const [dragging, setDragging] = useState(false);
    const [pasteHint, setPasteHint] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const resultRef = useRef<HTMLDivElement>(null);

    const { loading, loadingStep, loadingSteps, result, error, history, checkFact, clearHistory, reset } = useCheckFact();
    const { scanImage, isScanning, progress, scanError } = useOCR();

    const busy = loading || isScanning;
    const length = inputText.trim().length;
    const tooLong = inputText.length > MAX_CHARS;
    const canSubmit = !busy && length >= MIN_CHARS && !tooLong;

    // Bawa pengguna ke hasil begitu siap
    useEffect(() => {
        if (result) {
            resultRef.current?.focus({ preventScroll: true });
            resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [result]);

    const fill = (text: string) => {
        setInputText(text);
        setPasteHint("");
        textareaRef.current?.scrollIntoView({ block: "center" });
    };

    const readImage = async (file: File) => {
        if (busy) return;
        const text = await scanImage(file);
        if (text) fill(text);
    };

    const pasteFromClipboard = async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) fill(text);
            else setPasteHint("Papan klip masih kosong. Salin pesannya dulu.");
        } catch {
            setPasteHint("Browser tidak mengizinkan. Tekan lama di kotak teks, lalu pilih Tempel.");
            textareaRef.current?.focus();
        }
    };

    const submit = () => {
        if (canSubmit) checkFact(inputText);
    };

    const startOver = () => {
        reset();
        setInputText("");
        window.scrollTo({ top: 0, behavior: "smooth" });
        textareaRef.current?.focus({ preventScroll: true });
    };

    const toolStyle =
        "flex min-h-11 items-center gap-2 rounded-xl border border-garis px-3 text-sm font-semibold hover:border-kobalt hover:text-kobalt disabled:opacity-50";

    return (
        <main className="min-h-screen pb-10">
            <div className="bg-kobalt px-4 pb-10 pt-6 sm:px-6 lg:py-14">
                <div className="mx-auto grid max-w-2xl gap-8 lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-12">
                    <div className="di-atas-biru text-white">
                        <Header />
                    </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        submit();
                    }}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        const file = e.dataTransfer.files[0];
                        if (file) readImage(file);
                    }}
                    className={`min-w-0 rounded-3xl border-2 bg-white p-4 shadow-2xl shadow-black/20 sm:p-6 ${dragging ? "border-dashed border-kobalt" : "border-transparent"}`}
                >
                    <div className="flex items-center justify-between gap-3">
                        <label htmlFor="kabar" className="font-display text-lg font-bold">
                            Kabar yang dicek
                        </label>
                        {inputText && !busy && (
                            <button
                                type="button"
                                onClick={() => fill("")}
                                className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-redup hover:text-bahaya"
                            >
                                <X aria-hidden className="size-4" /> Kosongkan
                            </button>
                        )}
                    </div>

                    <textarea
                        id="kabar"
                        ref={textareaRef}
                        value={inputText}
                        disabled={busy}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit();
                        }}
                        onPaste={(e) => {
                            const image = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"));
                            if (image) {
                                e.preventDefault();
                                readImage(image);
                            }
                        }}
                        placeholder="Tempel pesan atau tautan di sini…"
                        aria-describedby="bantuan-kabar"
                        className="mt-2 block h-40 w-full resize-y rounded-2xl border border-garis bg-latar p-4 text-base leading-relaxed placeholder:text-redup focus:bg-white sm:text-lg"
                    />

                    <div id="bantuan-kabar" className="mt-1.5 flex justify-between gap-3 text-sm text-redup">
                        <span aria-live="polite">
                            {isScanning
                                ? `Membaca teks dari gambar… ${progress}%`
                                : length > 0 && length < MIN_CHARS
                                  ? `Tulis minimal ${MIN_CHARS} karakter.`
                                  : pasteHint || "Screenshot juga bisa ditarik atau ditempel ke sini."}
                        </span>
                        {inputText && (
                            <span className={`shrink-0 tabular-nums ${tooLong ? "font-bold text-bahaya" : ""}`}>
                                {inputText.length}/{MAX_CHARS}
                            </span>
                        )}
                    </div>

                    <SignalList text={inputText} />

                    <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file) readImage(file);
                        }}
                    />

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button type="button" onClick={pasteFromClipboard} disabled={busy} className={toolStyle}>
                            <ClipboardPaste aria-hidden className="size-4" /> Tempel
                        </button>
                        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={busy} className={toolStyle}>
                            {isScanning ? (
                                <Loader2 aria-hidden className="size-4 animate-spin" />
                            ) : (
                                <ImageUp aria-hidden className="size-4" />
                            )}
                            Unggah screenshot
                        </button>
                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-stabilo px-7 font-display text-lg font-extrabold hover:bg-amber-300 active:translate-y-px disabled:cursor-not-allowed disabled:bg-latar disabled:text-redup"
                        >
                            {loading ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Search aria-hidden className="size-5" />}
                            {loading ? "Mengecek…" : "Cek sekarang"}
                        </button>
                    </div>

                    {scanError && (
                        <p role="alert" className="mt-3 flex gap-2 text-sm text-bahaya">
                            <AlertCircle aria-hidden className="size-4 shrink-0" /> {scanError}
                        </p>
                    )}

                </form>
                </div>
            </div>

            <div className={`mx-auto mt-10 space-y-12 px-4 sm:px-6 ${result || loading ? "max-w-2xl" : "max-w-2xl lg:max-w-5xl"}`}>

                {error && (
                    <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-bahaya">
                        <AlertCircle aria-hidden className="size-5 shrink-0" />
                        <div>
                            <p>{error}</p>
                            <button type="button" onClick={submit} disabled={!canSubmit} className="mt-2 font-bold underline disabled:opacity-50">
                                Coba lagi
                            </button>
                        </div>
                    </div>
                )}

                {loading && (
                    <div role="status" className="rounded-3xl bg-white p-6">
                        <p className="sr-only">{loadingSteps[loadingStep]}</p>
                        <ol aria-hidden className="space-y-3">
                            {loadingSteps.map((step, i) => (
                                <li
                                    key={step}
                                    className={`flex items-center gap-3 ${i === loadingStep ? "font-bold" : "text-redup"}`}
                                >
                                    <span className="grid size-6 place-items-center">
                                        {i === loadingStep ? (
                                            <Loader2 className="size-5 animate-spin text-kobalt" />
                                        ) : (
                                            <span className={`size-2 rounded-full ${i < loadingStep ? "bg-kobalt" : "bg-garis"}`} />
                                        )}
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>
                    </div>
                )}

                {result && (
                    <div ref={resultRef} tabIndex={-1} className="scroll-mt-4 outline-none">
                        <ResultPanel data={result} onReset={startOver} />
                    </div>
                )}

                {!result && !loading && (
                    <>
                        <section aria-labelledby="judul-contoh">
                            <h2 id="judul-contoh" className="font-display text-2xl font-bold">
                                Pernah dapat pesan begini?
                            </h2>
                            <p className="mt-1 text-redup">Ketuk salah satu contoh rekaan ini untuk mencoba.</p>
                            <ul className="mt-5 grid gap-4 md:grid-cols-3">
                                {EXAMPLES.map((text) => (
                                    <li key={text} className="flex">
                                        <button
                                            type="button"
                                            onClick={() => fill(text)}
                                            disabled={busy}
                                            className="flex w-full flex-col justify-between gap-3 rounded-2xl rounded-tl-sm bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-kobalt-tua/15"
                                        >
                                            <span>
                                                <span className="flex items-center gap-1.5 text-sm italic text-redup">
                                                    <Forward aria-hidden className="size-4" /> Diteruskan berkali-kali
                                                </span>
                                                <span className="mt-2 block leading-relaxed">{text}</span>
                                            </span>
                                            <span className="self-end rounded-full bg-stabilo px-3 py-1 text-sm font-bold">
                                                Cek pesan ini
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <HistoryList items={history} onSelect={fill} onClear={clearHistory} />

                        <section aria-labelledby="judul-cara">
                            <h2 id="judul-cara" className="font-display text-2xl font-bold">
                                Cara kerjanya
                            </h2>
                            <ol className="mt-5 grid gap-5 md:grid-cols-3">
                                {STEPS.map(([title, body], i) => (
                                    <li key={title} className="flex gap-4 md:flex-col md:gap-3">
                                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-kobalt font-display font-bold text-white">
                                            {i + 1}
                                        </span>
                                        <div>
                                            <h3 className="font-bold">{title}</h3>
                                            <p className="mt-1 text-sm leading-relaxed text-redup">{body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    </>
                )}

                <footer className="border-t border-garis pt-5 text-sm leading-relaxed text-redup">
                    <p>
                        Hasil dibuat otomatis dan bisa keliru. Teks yang kamu cek dikirim ke layanan pencarian dan AI,
                        jadi jangan sertakan data pribadi.
                    </p>
                    <p className="mt-2">© {new Date().getFullYear()} CekDulu</p>
                </footer>
            </div>
        </main>
    );
}
