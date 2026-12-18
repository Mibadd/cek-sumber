import { RotateCcw } from "lucide-react";

interface HistoryListProps {
    items: string[];
    onSelect: (text: string) => void;
    onClear: () => void;
}

export default function HistoryList({ items, onSelect, onClear }: HistoryListProps) {
    if (items.length === 0) return null;

    return (
        <section aria-labelledby="judul-riwayat">
            <div className="flex items-center justify-between gap-4">
                <h2 id="judul-riwayat" className="font-display text-xl font-bold">
                    Pernah kamu cek
                </h2>
                <button
                    type="button"
                    onClick={onClear}
                    className="min-h-11 rounded-lg px-3 text-sm font-semibold text-redup hover:bg-white hover:text-bahaya"
                >
                    Hapus riwayat
                </button>
            </div>

            <ul className="mt-2 divide-y divide-garis overflow-hidden rounded-2xl border border-garis bg-white">
                {items.map((text) => (
                    <li key={text}>
                        <button
                            type="button"
                            onClick={() => onSelect(text)}
                            className="flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-stabilo/25"
                        >
                            <RotateCcw aria-hidden className="size-4 shrink-0 text-kobalt" />
                            <span className="truncate">{text}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
