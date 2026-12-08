import type { RankingEntry, RankingParams } from "../model/types";

// shortcut: 서버 순위 API(GSMC-Server-V4#335)가 아직 없어 임시 데이터를 돌려준다. API가 나오면 graphqlRequest 호출로 바꾼다.
export async function fetchRanking({ grade, classNumber, criterion }: RankingParams): Promise<RankingEntry[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const classes = classNumber == null ? [1, 2, 3, 4] : [classNumber];
  const maxScore = criterion === "TOTAL" ? 100 : 10;

  return classes
    .flatMap((cls) =>
      Array.from({ length: 16 }, (_, i) => ({
        memberId: `${grade}${cls}${String(i + 1).padStart(2, "0")}`,
        name: `학생${cls}-${i + 1}`,
        grade,
        classNumber: cls,
        number: i + 1,
        // 동점이 섞이도록 반·번호로 만든 임의 점수
        score: (cls * 7 + i * 13) % (maxScore + 1),
      })),
    )
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "ko"))
    .map((entry, i) => ({ ...entry, rank: i + 1 }));
}
