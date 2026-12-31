import { CERTIFICATION_CATEGORIES } from "@repo/lib";
import type { PendingScoreItemDto, ReviewedScoreItemDto } from "../api/types";
import type { PendingScore, ReviewedScore } from "../model/types";

function toScore({ score, member, categoryType, categoryKoreanName }: PendingScoreItemDto): PendingScore {
  const config = CERTIFICATION_CATEGORIES.find((item) => item.apiTypes.includes(categoryType));
  return {
    scoreId: score.scoreId,
    student: member,
    categoryCode: config?.code ?? null,
    categoryName: config?.name ?? categoryKoreanName,
    examType: score.submittedCategoryType ?? categoryType,
    activityName: score.activityName,
    scoreValue: score.scoreValue,
    activityDate: score.activityDate,
    competitionType: score.competitionType,
    updatedDate: score.updatedAt.slice(0, 10),
    files: [...score.files, ...(score.evidence?.files ?? [])],
    dgProjectId: score.dgProjectId,
    version: score.version,
    evidence: score.evidence && { title: score.evidence.title, content: score.evidence.content },
  };
}

export const toPendingScores = (items: PendingScoreItemDto[]): PendingScore[] => items.map(toScore);

export const toReviewedScore = (item: ReviewedScoreItemDto): ReviewedScore => ({
  ...toScore(item),
  status: item.score.scoreStatus,
  rejectionReason: item.score.rejectionReason,
  reviewedAt: item.score.reviewedAt,
});
