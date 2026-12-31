import assert from "node:assert/strict";
import { test } from "node:test";
import { filterRejectionCases } from "./filterRejectionCases.ts";

const cases = [
  { id: "1", category: "AWARD", categoryName: "수상경력", activityName: "Hackathon 대상", reason: "상장 누락" },
  { id: "2", category: "READING", categoryName: "독서활동", activityName: null, reason: "감상문 분량 부족" },
  { id: "3", category: "AWARD", categoryName: "수상경력", activityName: "교내 대회", reason: "날짜 누락" },
];
const ids = (params) => filterRejectionCases(cases, { category: null, keyword: "", ...params }).map((item) => item.id);

test("활동명과 반려 사유에서 대소문자 없이 찾는다", () => {
  assert.deepEqual(ids({ keyword: " hackathon " }), ["1"]);
  assert.deepEqual(ids({ keyword: "분량" }), ["2"]);
});

test("영역과 검색어를 함께 적용하고 빈 검색어는 무시한다", () => {
  assert.deepEqual(ids({ category: "AWARD", keyword: "누락" }), ["1", "3"]);
  assert.deepEqual(ids({ category: "READING", keyword: "누락" }), []);
  assert.deepEqual(ids({ keyword: "  " }), ["1", "2", "3"]);
});
