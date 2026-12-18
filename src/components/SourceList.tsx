import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { SourceData } from "@/types/result";

const CATEGORIES: Record<string, { label: string; style: string }> = {
    factcheck: { label: "Pemeriksa fakta", style: "bg-stabilo text-tinta" },
    government: { label: "Situs pemerintah", style: "bg-emerald-100 text-aman" },
    news: { label: "Media berita", style: "bg-blue-100 text-kobalt-tua" },
    graylist: { label: "Blog atau media sosial", style: "bg-amber-100 text-waspada" },
    other: { label: "Situs lain", style: "bg-slate-100 text-redup" },
};

const categoryOf = (s: SourceData) => (s.category in CATEGORIES ? s.category : "other");

export default function SourceList({ sources: all }: { sources: SourceData[] }) {
    const [filter, setFilter] = useState<string | null>(null);
    const categories = [...new Set(all.map(categoryOf))];
    const sources = filter ? all.filter((s) => categoryOf(s) === filter) : all;

    return (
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
                                    ? all.filter((s) => categoryOf(s) === key).length
                                    : all.length}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {all.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-dashed border-garis bg-white p-6 text-redup">
                    Belum ada sumber yang cocok. Coba tempel kalimat inti kabarnya saja, atau cari di
                    turnbackhoax.id.
                </p>
            ) : (
                <ul className="mt-3 divide-y divide-garis overflow-hidden rounded-2xl border border-garis bg-white">
                    {sources.map((s) => {
                        const category = CATEGORIES[categoryOf(s)];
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
    );
}
