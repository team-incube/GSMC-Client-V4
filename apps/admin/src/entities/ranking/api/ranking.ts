import { CERTIFICATION_CATEGORIES, graphqlRequest } from "@repo/lib";
import type { RankingEntry, RankingParams } from "../model/types";

type ScoreRankingDto = {
  rank: number;
  score: number;
  member: { id: string; name: string; grade: number; classNumber: number; number: number };
};

const SCORE_RANKING = `
  query($input: SearchScoreRankingInput!) {
    scoreRanking(input: $input) {
      rank
      score
      member { id name grade classNumber number }
    }
  }
`;

// 화면 항목을 서버 CategoryType 하나로 바꾼다. 공인점수는 TOEIC 하나로 보내면 서버가 JLPT·JPT까지 합쳐 계산한다.
function toCategoryType(criterion: RankingParams["criterion"]) {
  if (criterion === "TOTAL") return null;
  return CERTIFICATION_CATEGORIES.find((category) => category.code === criterion)?.apiTypes[0] ?? null;
}

export async function fetchRanking({ grade, classNumber, criterion }: RankingParams): Promise<RankingEntry[]> {
  const { scoreRanking } = await graphqlRequest<{ scoreRanking: ScoreRankingDto[] }>(SCORE_RANKING, {
    input: { grade, classNumber, categoryType: toCategoryType(criterion) },
  });
  return scoreRanking.map(({ rank, score, member }) => ({
    rank,
    score,
    memberId: member.id,
    name: member.name,
    grade: member.grade,
    classNumber: member.classNumber,
    number: member.number,
  }));
}
