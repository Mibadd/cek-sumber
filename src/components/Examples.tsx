import { Forward } from "lucide-react";

const EXAMPLES = [
    "Pemerintah membagikan bansos Rp2 juta untuk semua warga, segera daftar lewat tautan ini sebelum ditutup!",
    "Rebusan daun ini terbukti menyembuhkan diabetes dalam 3 hari, dokter merahasiakannya. Sebarkan!",
    "BMKG memastikan gempa besar akan terjadi malam ini, warga diminta segera mengungsi.",
];

export default function Examples({ onSelect }: { onSelect: (text: string) => void }) {
    return (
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
                            onClick={() => onSelect(text)}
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
    );
}
