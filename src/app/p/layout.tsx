import type { Metadata } from "next";

// 부모 화면을 홈 화면에 설치하면 아이 화면(/c)이 아니라 부모 화면(/p)이 열리도록 따로 manifest를 쓴다
export const metadata: Metadata = { title: "시윤 공부방 · 부모", manifest: "/parent.webmanifest" };

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
