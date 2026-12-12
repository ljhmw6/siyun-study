// 문제 자료 표(data.table: 첫 줄이 머리글)와 사고 유형(data.rtype) 이름. 사회·과학 개념 확인 문제가 함께 씀.
export const RTYPE: Record<string, string> = { A: "기본 개념", B: "정보 연결", C: "원인·결과", D: "자료 해석", E: "상황 적용", F: "근거 판단" };

export function QTable({ rows, size = "text-lg" }: { rows?: string[][]; size?: string }) {
  if (!rows?.length) return null;
  return (
    <div className="mb-3 overflow-x-auto">
      <table className={`w-full border text-center ${size}`}><tbody>
        {rows.map((row, ri) => <tr key={ri} className={ri === 0 ? "bg-slate-50 font-semibold" : ""}>{row.map((c, ci) => <td key={ci} className="border p-1.5">{c}</td>)}</tr>)}
      </tbody></table>
    </div>
  );
}
