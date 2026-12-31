import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesSubmission } from "./submissionRows.ts";

const score = {
  activityName: "AI 해커톤",
  categoryName: "봉사활동",
  evidence: { title: "참가 보고서", content: "React로 만든 서비스" },
};

test("활동명, 증빙 제목·내용, 카테고리 이름에서 찾는다", () => {
  for (const keyword of ["해커톤", "보고서", "react", "봉사"]) {
    assert.equal(matchesSubmission(score, keyword), true, keyword);
  }
  assert.equal(matchesSubmission(score, "토익"), false);
});

test("활동명과 증빙이 없어도 카테고리 이름으로 찾는다", () => {
  const empty = { activityName: null, categoryName: "봉사활동", evidence: null };

  assert.equal(matchesSubmission(empty, "봉사"), true);
  assert.equal(matchesSubmission(empty, "보고서"), false);
});
