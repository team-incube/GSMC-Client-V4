// 실행: npm test -w admin (Node 22.18+ 의 TypeScript 타입 제거 기능 사용)
import assert from "node:assert/strict";
import { test } from "node:test";
import { QueryClient } from "@tanstack/react-query";
import { removeReviewedScore } from "./removeReviewedScore.ts";

const item = (scoreId) => ({ categoryType: "AWARD", categoryKoreanName: "수상", member: { id: "1" }, score: { scoreId } });
const pendingKey = (grade) => ["scores", "pending", { grade, classNumber: null }];

test("처리한 건만 목록에서 뺀다", () => {
  assert.deepEqual(removeReviewedScore([item("1"), item("2")], "1"), [item("2")]);
});

test("캐시가 비어 있으면 그대로 둔다", () => {
  assert.equal(removeReviewedScore(undefined, "1"), undefined);
});

// #184: 캐시 모양이 맞지 않아 onSuccess가 던지면 성공한 심사도 실패 토스트가 떴다.
test("연속 승인 시 모든 심사 대기 캐시에서 예외 없이 빠진다", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(pendingKey(null), [item("1"), item("2"), item("3")]);
  queryClient.setQueryData(pendingKey(2), [item("2"), item("3")]);

  for (const scoreId of ["1", "2"]) {
    const result = await queryClient
      .getMutationCache()
      .build(queryClient, {
        mutationFn: async () => {},
        onSuccess: () =>
          queryClient.setQueriesData({ queryKey: ["scores", "pending"] }, (prev) => removeReviewedScore(prev, scoreId)),
      })
      .execute(undefined)
      .then(() => "success", () => "error");
    assert.equal(result, "success");
  }

  assert.deepEqual(queryClient.getQueryData(pendingKey(null)), [item("3")]);
  assert.deepEqual(queryClient.getQueryData(pendingKey(2)), [item("3")]);
});
