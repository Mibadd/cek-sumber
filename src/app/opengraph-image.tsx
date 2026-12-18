import { ImageResponse } from "next/og";

// Gambar pratinjau saat tautan dibagikan (WhatsApp, Facebook, X)
export const alt = "CekDulu: cek kabar sebelum diteruskan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Warna yang sama dengan globals.css
const KOBALT = "#2440c9";
const STABILO = "#ffd43b";
const TINTA = "#16192b";

export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 72,
                    background: KOBALT,
                    color: "white",
                }}
            >
                <div style={{ display: "flex", fontSize: 44 }}>CekDulu</div>
                <div style={{ display: "flex", flexDirection: "column", fontSize: 88, lineHeight: 1.1, letterSpacing: -2 }}>
                    <div style={{ display: "flex" }}>Dapat kabar heboh?</div>
                    <div style={{ display: "flex" }}>Cek dulu sebelum diteruskan.</div>
                </div>
                <div style={{ display: "flex" }}>
                    <div
                        style={{
                            display: "flex",
                            background: STABILO,
                            color: TINTA,
                            borderRadius: 20,
                            padding: "20px 36px",
                            fontSize: 36,
                        }}
                    >
                        Tempel pesan atau tautannya, lihat sumbernya
                    </div>
                </div>
            </div>
        ),
        size
    );
}
