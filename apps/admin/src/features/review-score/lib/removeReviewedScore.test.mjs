// 실행: npm test -w admin
import assert from "node:assert/strict";
import { test } from "node:test";
import { removeReviewedScore } from "./removeReviewedScore.ts";

const item = (scoreId) => ({ categoryType: "AWARD", categoryKoreanName: "수상", member: { id: "1" }, score: { scoreId } });

test("처리한 건만 목록에서 뺀다", () => {
  assert.deepEqual(removeReviewedScore([item("1"), item("2")], "1"), [item("2")]);
});

test("캐시가 비어 있으면 그대로 둔다", () => {
  assert.equal(removeReviewedScore(undefined, "1"), undefined);
});
