import { useRef, useState, type RefObject } from "react";
import { AlertCircle, ClipboardPaste, ImageUp, Loader2, Search, X } from "lucide-react";
import SignalList from "@/components/SignalList";
import { useOCR } from "@/hooks/useOCR";
import { MAX_CHARS, MIN_CHARS } from "@/lib/limits";

const TOOL_STYLE =
    "flex min-h-11 items-center gap-2 rounded-xl border border-garis px-3 text-sm font-semibold hover:border-kobalt hover:text-kobalt disabled:opacity-50";

type Props = {
    value: string;
    onChange: (text: string) => void;
    onSubmit: () => void;
    loading: boolean;
    textareaRef: RefObject<HTMLTextAreaElement | null>;
};

export default function CheckForm({ value, onChange, onSubmit, loading, textareaRef }: Props) {
    const [dragging, setDragging] = useState(false);
    const [pasteHint, setPasteHint] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { scanImage, isScanning, progress, scanError } = useOCR();

    const busy = loading || isScanning;
    const length = value.trim().length;
    const tooLong = value.length > MAX_CHARS;
    const canSubmit = !busy && length >= MIN_CHARS && !tooLong;

    const fill = (text: string) => {
        onChange(text);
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

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit();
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
                {value && !busy && (
                    <button
                        type="button"
                        onClick={() => onChange("")}
                        className="flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-redup hover:text-bahaya"
                    >
                        <X aria-hidden className="size-4" /> Kosongkan
                    </button>
                )}
            </div>

            <textarea
                id="kabar"
                ref={textareaRef}
                value={value}
                disabled={busy}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) onSubmit();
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
                {value && (
                    <span className={`shrink-0 tabular-nums ${tooLong ? "font-bold text-bahaya" : ""}`}>
                        {value.length}/{MAX_CHARS}
                    </span>
                )}
            </div>

            <SignalList text={value} />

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
                <button type="button" onClick={pasteFromClipboard} disabled={busy} className={TOOL_STYLE}>
                    <ClipboardPaste aria-hidden className="size-4" /> Tempel
                </button>
                <button type="button" onClick={() => fileInputRef.current?.click()} disabled={busy} className={TOOL_STYLE}>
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
    );
}
