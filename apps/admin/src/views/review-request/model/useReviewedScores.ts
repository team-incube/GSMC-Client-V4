import { useState } from "react";
import { type ReviewedScoreFilter, useReviewedScoresQuery } from "@/entities/score";

type Conditions = Omit<ReviewedScoreFilter, "page">;

export function useReviewedScores(conditions: Conditions, { enabled }: { enabled: boolean }) {
  const [page, setPage] = useState(1);

  // 조건이 바뀌면 첫 페이지부터 본다. 검색어는 입력이 멈춘 뒤에 바뀌어 입력 이벤트가 아니라 여기서 맞춘다.
  const conditionKey = JSON.stringify(conditions);
  const [prevConditionKey, setPrevConditionKey] = useState(conditionKey);
  if (prevConditionKey !== conditionKey) {
    setPrevConditionKey(conditionKey);
    setPage(1);
  }

  const query = useReviewedScoresQuery({ ...conditions, page }, { enabled });

  // 목록이 줄어 보던 페이지가 없어지면 마지막 페이지로 옮긴다.
  if (query.data && !query.isPlaceholderData && page > query.data.totalPages) setPage(query.data.totalPages);

  return { query, page, setPage };
}
