import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "시윤랩", description: "생각을 시작하고, 끝까지 완성하다.", manifest: "/lab.webmanifest" };
export const viewport: Viewport = { themeColor: "#0f172a" };

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return <div className="lab-root min-h-screen">{children}</div>;
}
