// 기초연산 문제 생성 (서버 전용, 정답은 DB에만 저장)
const r = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const nz = (a: number, b: number) => { let x = 0; while (x === 0) x = r(a, b); return x; };
const fmt = (n: number) => (n < 0 ? `(${n})` : `${n}`);

export const ARITH_LEVELS: Record<number, string> = {
  1: "자연수 덧셈·뺄셈 (세 자리)",
  2: "자연수 곱셈·나눗셈",
  3: "음수 덧셈·뺄셈",
  4: "음수 곱셈·나눗셈",
  5: "혼합 계산 (괄호, 음수 포함)",
};

export function makeProblem(level: number): { q: string; a: number } {
  switch (level) {
    case 1: {
      if (Math.random() < 0.5) { const a = r(100, 999), b = r(100, 999); return { q: `${a} + ${b}`, a: a + b }; }
      const a = r(200, 999), b = r(100, a); return { q: `${a} − ${b}`, a: a - b };
    }
    case 2: {
      if (Math.random() < 0.5) { const a = r(12, 99), b = r(3, Math.random() < 0.5 ? 9 : 39); return { q: `${a} × ${b}`, a: a * b }; }
      const b = r(3, 19), ans = r(4, 60); return { q: `${b * ans} ÷ ${b}`, a: ans };
    }
    case 3: {
      const a = nz(-30, 30), b = nz(-30, 30);
      if (Math.random() < 0.5) return { q: `${a} + ${fmt(b)}`, a: a + b };
      return { q: `${a} − ${fmt(b)}`, a: a - b };
    }
    case 4: {
      if (Math.random() < 0.5) { const a = nz(-12, 12), b = nz(-12, 12); return { q: `${a} × ${fmt(b)}`, a: a * b }; }
      const b = nz(-12, 12), ans = nz(-12, 12); return { q: `${b * ans} ÷ ${fmt(b)}`, a: ans };
    }
    default: {
      const a = nz(-12, 12), b = nz(-9, 9), c = nz(-9, 9);
      const t = r(0, 3);
      if (t === 0) return { q: `${a} + ${fmt(b)} × ${fmt(c)}`, a: a + b * c };
      if (t === 1) return { q: `(${a} − ${fmt(b)}) × ${fmt(c)}`, a: (a - b) * c };
      if (t === 2) { const m = nz(-6, 6); return { q: `${b * m} ÷ ${fmt(b)} − ${fmt(c)}`, a: m - c }; }
      return { q: `${fmt(a)} × ${fmt(b)} + ${fmt(c)} × 2`, a: a * b + c * 2 };
    }
  }
}

export function makeSet(level: number, n: number) {
  const seen = new Set<string>();
  const out: { q: string; a: number }[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    const p = makeProblem(level);
    if (seen.has(p.q)) continue;
    seen.add(p.q); out.push(p);
  }
  return out;
}
