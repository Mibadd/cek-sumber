import { useState } from "react";

export default function TipChecklist({ tips }: { tips: string[] }) {
    const [checked, setChecked] = useState<string[]>([]);

    return (
        <section aria-labelledby="judul-langkah">
            <h2 id="judul-langkah" className="font-display text-2xl font-bold">
                Sebelum membagikan, pastikan
            </h2>
            <p aria-live="polite" className="mt-1 text-redup">
                {tips.length > 0 && checked.length === tips.length
                    ? "Semua sudah dipastikan. Sekarang keputusanmu lebih berdasar."
                    : `${checked.length} dari ${tips.length} sudah dipastikan.`}
            </p>
            <ul className="mt-3 space-y-2">
                {tips.map((t) => (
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
    );
}
