import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CekDulu — Meja Verifikasi Fakta & Silang Sumber",
    template: "%s | CekDulu",
  },
  description:
    "Verifikasi klaim viral, pesan berantai, tautan berita, dan tangkapan layar secara cepat melalui silang sumber media kredibel dan pemeriksa fakta.",
  keywords: [
    "cek fakta",
    "verifikasi berita",
    "anti hoaks",
    "silang sumber",
    "cek sumber",
    "turnbackhoax",
  ],
  openGraph: {
    title: "CekDulu — Meja Verifikasi Fakta & Silang Sumber",
    description:
      "Periksa sebelum menyebar. Analisis klaim viral dengan pembanding sumber terverifikasi.",
    url: "https://cek-sumber.vercel.app",
    siteName: "CekDulu",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CekDulu — Meja Verifikasi Fakta",
    description: "Analisis risiko klaim viral dan silang sumber kredibel dalam hitungan detik.",
  },
  icons: {
    icon: "/icon.jpg",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${newsreader.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning={true}
        className="font-sans bg-paper text-ink antialiased selection:bg-[#C83E2B]/15 selection:text-[#151412]"
      >
        {children}
      </body>
    </html>
  );
}
