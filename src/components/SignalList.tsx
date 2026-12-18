import { findSignals } from "@/lib/signals";

export default function SignalList({ text }: { text: string }) {
    const signals = findSignals(text);
    if (signals.length === 0) return null;

    return (
        <div className="mt-3 rounded-2xl border border-dashed border-amber-400 bg-amber-50 p-3">
            <p aria-live="polite" className="text-sm font-bold">
                {signals.length} ciri pesan berantai terlihat
            </p>
            <ul className="mt-2 space-y-2">
                {signals.map((s) => (
                    <li key={s.id} className="muncul text-sm leading-relaxed">
                        <mark className="rounded bg-stabilo px-1 font-semibold text-tinta wrap-break-word">{s.found}</mark>{" "}
                        <span className="font-semibold">{s.label}.</span> <span className="text-redup">{s.why}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-2 text-xs text-redup">Ini baru ciri tulisannya, belum tentu kabarnya salah.</p>
        </div>
    );
}
