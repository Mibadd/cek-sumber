import { SearchCheck } from "lucide-react";

export default function Header() {
    return (
        <header>
            <div className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="grid size-9 place-items-center rounded-lg bg-stabilo text-tinta">
                    <SearchCheck aria-hidden className="size-5" />
                </span>
                CekDulu
            </div>
            <h1 className="mt-8 max-w-xl font-display text-[2rem] font-extrabold leading-[1.1] tracking-tight text-balance sm:text-5xl">
                Dapat kabar heboh? Cek dulu sebelum diteruskan.
            </h1>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/85">
                Tempel pesan atau tautannya. Kami carikan sumber pembanding dan tunjukkan seberapa berisiko kabar itu.
            </p>
        </header>
    );
}
