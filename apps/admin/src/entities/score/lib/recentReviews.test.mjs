// 실행: npm test -w admin
import assert from "node:assert/strict";
import { test } from "node:test";
import { hasAllRecentReviews, pickRecentReviews } from "./recentReviews.ts";

const item = (scoreId, reviewedAt, updatedAt = reviewedAt) => ({ score: { scoreId, reviewedAt, updatedAt } });
const ids = (items) => items.map(({ score }) => score.scoreId);

test("최근 수정순이 아니라 심사 시각순으로 고른다", () => {
  const items = [
    item("old", "2026-12-01T09:00:00", "2026-12-31T10:00:00"),
    item("new", "2026-12-30T09:00:00"),
    item("mid", "2026-12-20T09:00:00"),
  ];

  assert.deepEqual(ids(pickRecentReviews(items, 2)), ["new", "mid"]);
});

test("심사 시각이 없는 건은 빼고, 페이지 경계에서 겹친 건은 한 번만 넣는다", () => {
  const items = [item("1", null, "2026-12-31T10:00:00"), item("2", "2026-12-30T09:00:00"), item("2", "2026-12-30T09:00:00")];

  assert.deepEqual(ids(pickRecentReviews(items, 10)), ["2"]);
});

test("남은 페이지에 더 최근에 심사한 건이 있을 수 있으면 끝내지 않는다", () => {
  const recent = [item("1", "2026-12-30T09:00:00"), item("2", "2026-12-29T09:00:00")];

  assert.equal(hasAllRecentReviews([], 2), false);
  assert.equal(hasAllRecentReviews(recent, 3), false);
  assert.equal(hasAllRecentReviews(recent, 2), false);
  assert.equal(hasAllRecentReviews([...recent, item("3", null, "2026-12-29T08:59:59.500")], 2), false);
  assert.equal(hasAllRecentReviews([...recent, item("3", null, "2026-12-28T09:00:00")], 2), true);
});
