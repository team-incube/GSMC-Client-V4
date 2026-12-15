import type { AwardCompetitionType, SubmissionStatus } from "../model/types";

export type ScoresByCategoryResponse = {
  myScoresByCategory: {
    categoryType: string;
    categoryEnglishName: string;
    categoryKoreanName: string;
    recognizedScore: number;
    // 반려만 빼고 심사중까지 승인된다고 가정한 인정 점수
    expectedScore: number;
    scores: { scoreId: string; activityName: string | null; scoreStatus: SubmissionStatus }[];
  }[];
};

export type MyScoresResponse = {
  myScores: {
    scoreId: string;
    scoreStatus: SubmissionStatus;
    activityName: string | null;
    scoreValue: number | null;
    updatedAt: string | null;
    file: { originalName: string } | null;
    rejectionReason: string | null;
    activityDate: string | null;
    competitionType: AwardCompetitionType | null;
    // TOEIC·JPT·JLPT는 같은 TOEIC 카테고리로 묶이므로, 실제로 제출한 시험 종류는 여기서 알 수 있다.
    submittedCategoryType: string | null;
  }[];
};

export type MyTotalScoreResponse = {
  myTotalScore: { totalScore: number };
};

export type MyMemberResponse = {
  myMember: { name: string; grade: number | null };
};

// 서버 CategoryType 중 파일과 함께 점수를 신청하는 카테고리
export type ScoreCategoryType =
  | "AWARD"
  | "EXTERNAL_ACTIVITY"
  | "CERTIFICATE"
  | "NEWRROW_SCHOOL"
  | "READ_A_THON"
  | "NCS"
  | "TOEIC"
  | "JPT"
  | "JLPT"
  | "TOPCIT"
  | "VOLUNTEER";

export type AddScoreWithFileResponse = {
  addScoreWithFile: { scoreId: string };
};

export type AddScoreOnlyResponse = {
  addScoreOnly: { scoreId: string };
};

export type PatchMyScoreResponse = {
  patchMyScore: { scoreId: string };
};

export type MyPercentInGradeResponse = {
  myPercentInGrade: { bottomPercentile: number };
};
