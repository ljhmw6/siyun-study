import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "시윤 공부방", description: "시윤이의 학습·생활 루틴", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4f46e5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ko"><head><link rel="manifest" href="/manifest.webmanifest" /><link rel="apple-touch-icon" href="/icon-192.png" /><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" /></head><body className="min-h-screen">{children}</body></html>);
}
