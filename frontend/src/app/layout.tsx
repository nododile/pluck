import type { Metadata, Viewport } from "next";
import { Fraunces, Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["italic", "normal"],
});

export const metadata: Metadata = {
  title: "Pluck · Paste a TikTok link. Get the file. Done.",
  description:
    "A clean, fast, ad-free TikTok downloader. Paste a link and the download starts on its own. No sign-up. No watermarks.",
  keywords: [
    "tiktok video downloader",
    "download tiktok video",
    "tiktok no watermark",
    "no ads",
    "free downloader",
  ],
  authors: [{ name: "Pluck" }],
  openGraph: {
    title: "Pluck · Paste a TikTok link. Get the file. Done.",
    description:
      "Clean, ad-free TikTok downloader. No sign-up, no watermarks.",
    type: "website",
    url: "/",
    siteName: "Pluck",
  },
  twitter: {
    card: "summary",
    title: "Pluck · Paste a TikTok link. Get the file. Done.",
    description: "Clean, ad-free TikTok downloader.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#EEF2F6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  );
}
