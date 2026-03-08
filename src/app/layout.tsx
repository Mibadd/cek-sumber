import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Konfigurasi font
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Metadata SEO
export const metadata: Metadata = {
  title: {
    default: "Cek Sumber & Konteks | Verifikasi Fakta Cepat",
    template: "%s | Cek Sumber",
  },
  description:
    "Aplikasi AI untuk mendeteksi potensi hoax, cek fakta, dan analisis konteks berita secara otomatis dan real-time.",

  keywords: [
    "cek fakta",
    "hoax buster",
    "verifikasi berita",
    "anti hoax",
    "AI news analysis",
  ],

  authors: [{ name: "Nama Anda", url: "https://github.com/username-anda" }],
  creator: "Nama Anda",

  openGraph: {
    title: "Cek Sumber & Konteks",
    description: "Jangan asal share! Cek dulu kebenaran berita viral di sini.",
    url: "https://cek-sumber.vercel.app",
    siteName: "Cek Sumber",
    locale: "id_ID",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Cek Sumber & Konteks",
    description: "Analisis risiko berita viral dalam hitungan detik.",
  },

  icons: {
    icon: "/icon.jpg",
  },

  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
  ),
};

// Root layout aplikasi
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        suppressHydrationWarning={true}
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}