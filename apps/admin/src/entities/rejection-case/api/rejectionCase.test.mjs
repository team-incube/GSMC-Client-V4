import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { apiClient } from "@repo/lib";
import { fetchRejectionCaseDetail, fetchRejectionCases } from "./rejectionCase.ts";

const originalAdapter = apiClient.defaults.adapter;
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
});

function respond(toData) {
  apiClient.defaults.adapter = async (config) => {
    const data = { data: toData(JSON.parse(config.data)) };
    return { status: 200, statusText: "200", data, headers: {}, config };
  };
}

const base = {
  rejectionId: "3",
  categoryType: "JLPT",
  categoryKoreanName: "JLPT",
  activityName: null,
  rejectionReason: "증빙 부족",
  rejectedAt: "2026-05-01T10:00:00",
};
const detail = (patch) => ({
  scoreRejection: { ...base, snapshot: null, files: [], currentScore: null, ...patch },
});

test("목록은 페이지 경계에서 겹친 사례를 한 번만 넣는다", async () => {
  const pages = [[base], [base, { ...base, rejectionId: "2" }]];
  respond(({ variables }) => ({ scoreRejections: { items: pages[variables.input.page], totalPages: 2 } }));

  assert.deepEqual((await fetchRejectionCases(2026)).map(({ id }) => id), ["3", "2"]);
});

test("반려 당시 제출 내용과 현재 상태를 나눠 돌려준다", async () => {
  respond(() =>
    detail({
      snapshot: {
        scoreValue: 8,
        submittedCategoryType: "JLPT",
        activityDate: "2026-04-01",
        competitionType: null,
        evidenceTitle: null,
        evidenceContent: null,
      },
      files: [
        { fileId: "1", documentType: "성적표", file: { uri: "/a" } },
        { fileId: "2", documentType: null, file: null },
      ],
      currentScore: { scoreStatus: "APPROVED" },
    }),
  );

  const { submission, currentStatus } = await fetchRejectionCaseDetail("3");

  assert.equal(currentStatus, "APPROVED");
  assert.equal(submission.categoryCode, "LANGUAGE_SCORE");
  assert.equal(submission.examType, "JLPT");
  assert.equal(submission.evidence, null);
  assert.deepEqual(submission.files, [
    { id: "1", documentType: "성적표", uri: "/a" },
    { id: "2", documentType: "증빙서류", uri: null },
  ]);
});

test("당시 자료가 없고 점수가 삭제됐으면 둘 다 null이다", async () => {
  respond(() => detail());

  const { submission, currentStatus, reason } = await fetchRejectionCaseDetail("3");

  assert.equal(submission, null);
  assert.equal(currentStatus, null);
  assert.equal(reason, "증빙 부족");
});

test("학생 식별 정보는 요청하지 않는다", async () => {
  let query;
  respond((body) => {
    query = body.query;
    return detail();
  });

  await fetchRejectionCaseDetail("3");

  assert.doesNotMatch(query, /student|displayName|originalName/);
});
