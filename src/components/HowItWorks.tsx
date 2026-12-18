const STEPS = [
    ["Tempel kabarnya", "Teks pesan, tautan berita, atau screenshot."],
    ["Kami cari pembandingnya", "Dari pemeriksa fakta, situs pemerintah, dan media berita."],
    ["Kamu yang memutuskan", "Baca skor, alasan, dan sumbernya sebelum membagikan."],
];

export default function HowItWorks() {
    return (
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
    );
}
