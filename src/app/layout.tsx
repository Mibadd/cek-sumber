import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// 1. Konfigurasi Font
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 2. Metadata Lengkap (SEO + Open Graph)
export const metadata: Metadata = {
  // Judul & Deskripsi Dasar
  title: {
    default: "Cek Sumber & Konteks | Verifikasi Fakta Cepat",
    template: "%s | Cek Sumber"
  },
  description: "Aplikasi AI untuk mendeteksi potensi hoax, cek fakta, dan analisis konteks berita secara otomatis dan real-time.",

  // Metadata untuk Mesin Pencari
  keywords: ["cek fakta", "hoax buster", "verifikasi berita", "anti hoax", "AI news analysis"],
  authors: [{ name: "Nama Anda", url: "https://github.com/username-anda" }], // Ganti username github
  creator: "Nama Anda",

  // Open Graph (Untuk Preview di Facebook, LinkedIn, WhatsApp)
  openGraph: {
    title: "Cek Sumber & Konteks",
    description: "Jangan asal share! Cek dulu kebenaran berita viral di sini.",
    url: "https://cek-sumber.vercel.app", // Ganti dengan domain asli nanti saat deploy
    siteName: "Cek Sumber",
    locale: "id_ID",
    type: "website",
  },

  // Twitter Card (Untuk Preview di X/Twitter)
  twitter: {
    card: "summary_large_image",
    title: "Cek Sumber & Konteks",
    description: "Analisis risiko berita viral dalam hitungan detik.",
    // images: ["/opengraph-image.png"], // Otomatis terdeteksi jika file ada di src/app/
  },

  // Icons
  icons: {
    icon: "/icon.jpg",
    // shortcut: "/favicon.ico",
    // apple: "/apple-touch-icon.png",
  },

  // MetadataBase (PENTING untuk menyelesaikan URL gambar otomatis)
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"),
};

// 3. Root Layout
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