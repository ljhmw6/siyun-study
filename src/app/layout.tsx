import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "시윤 공부방", description: "시윤이의 학습·생활 루틴", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ko"><body className="min-h-screen">{children}</body></html>);
}
