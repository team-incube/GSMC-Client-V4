import type { RejectionCase, RejectionCaseParams } from "../model/types";

const MOCK_CASES: Omit<RejectionCase, "id" | "rejectedAt">[] = [
  {
    category: "VOLUNTEER",
    activityName: "지역 아동센터 학습 봉사",
    reason: "봉사 확인서에 기관 직인이 없습니다. 직인이 찍힌 확인서를 다시 첨부해 주세요.",
  },
  {
    category: "LICENSE",
    activityName: "정보처리기능사",
    reason: "필기 합격 확인서만 첨부되었습니다. 최종 합격한 자격증 사본을 제출해 주세요.",
  },
  {
    category: "AWARD",
    activityName: "교내 코딩 경진대회",
    reason: "상장 이미지가 흐려 수상 등급을 확인할 수 없습니다. 선명한 스캔본으로 다시 제출해 주세요.",
  },
  {
    category: "READING",
    activityName: "클린 코드",
    reason: "독후감 분량이 기준(600자)에 못 미칩니다. 내용을 보완해 다시 제출해 주세요.",
  },
  {
    category: "LANGUAGE_SCORE",
    activityName: "TOEIC",
    reason: "성적 유효기간(2년)이 지난 점수입니다. 유효기간 안의 성적표를 제출해 주세요.",
  },
  {
    category: "EXTERNAL_ACTIVITY",
    activityName: "SW 캠프 참가",
    reason: "수료증 없이 참가 신청 내역만 첨부되었습니다. 수료증이나 주최 측 확인서를 첨부해 주세요.",
  },
  {
    category: "PROJECT",
    activityName: "급식 알림 앱",
    reason: "본인의 역할이 드러나지 않습니다. 담당한 기능과 기여 내용을 활동 설명에 적어 주세요.",
  },
  {
    category: "VOLUNTEER",
    activityName: "환경 정화 활동",
    reason: "같은 활동이 이미 인정되어 중복 제출로 반려합니다.",
  },
];

// shortcut: 서버 반려 사례 API(GSMC-Server-V4#339)가 아직 없어 임시 데이터를 돌려준다. API가 나오면 graphqlRequest 호출과 페이지네이션으로 바꾼다.
export async function fetchRejectionCases({ year, category }: RejectionCaseParams): Promise<RejectionCase[]> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  return MOCK_CASES.map((item, i) => ({
    ...item,
    id: `${year}-${i}`,
    rejectedAt: `${year}-${String(11 - i).padStart(2, "0")}-${String(3 + i * 3).padStart(2, "0")}T09:00:00+09:00`,
  })).filter((item) => category == null || item.category === category);
}
