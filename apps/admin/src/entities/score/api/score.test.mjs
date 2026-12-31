// 실행: npm test -w admin
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { apiClient } from "@repo/lib";
import { fetchReviewedScores, fetchSubmissionMemberIds } from "./score.ts";

const filter = { status: null, grade: null, classNumber: null, categoryType: null, name: "", keyword: "", page: 1 };
const item = (memberId, score = {}) => ({
  categoryType: "PROJECT_PARTICIPATION",
  categoryKoreanName: "프로젝트 참여",
  member: { id: memberId, name: "강도윤", grade: 2, classNumber: 1, number: 5 },
  score: {
    scoreId: "1",
    activityName: null,
    scoreValue: 2,
    updatedAt: "2026-12-01T10:00:00",
    activityDate: null,
    competitionType: null,
    submittedCategoryType: null,
    dgProjectId: null,
    files: [],
    evidence: null,
    scoreStatus: "APPROVED",
    rejectionReason: null,
    ...score,
  },
});
const originalAdapter = apiClient.defaults.adapter;
let pages;
let inputs;

beforeEach(() => {
  pages = [[item("1")]];
  inputs = [];
  apiClient.defaults.adapter = async (config) => {
    const { input } = JSON.parse(config.data).variables;
    inputs.push(input);
    const reviewScores = {
      items: pages[input.page] ?? [],
      totalPages: pages.length,
      totalElements: pages.flat().length,
    };
    return { status: 200, statusText: "200", data: { data: { reviewScores } }, headers: {}, config };
  };
});

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
});

test("결과를 고르지 않으면 심사 대기를 뺀 승인·반려만 조회한다", async () => {
  await fetchReviewedScores(filter);

  assert.deepEqual(inputs[0], { statuses: ["APPROVED", "REJECTED"], limit: 20, page: 0 });
});

test("고른 조건을 서버 조건으로 보낸다", async () => {
  await fetchReviewedScores({
    status: "REJECTED",
    grade: 2,
    classNumber: 1,
    categoryType: "JLPT",
    name: "강",
    keyword: "해커톤",
    page: 3,
  });

  assert.deepEqual(inputs[0], {
    statuses: ["REJECTED"],
    grade: 2,
    classNumber: 1,
    name: "강",
    categoryType: "JLPT",
    keyword: "해커톤",
    limit: 20,
    page: 2,
  });
});

test("심사 결과와 함께 직접 첨부·증빙자료의 파일을 모두 돌려준다", async () => {
  const direct = { displayName: "신청서.pdf", uri: "/a" };
  const evidence = { displayName: "보고서.pdf", uri: "/b" };
  pages = [
    [
      item("1", {
        scoreStatus: "REJECTED",
        rejectionReason: "분량 부족",
        files: [direct],
        evidence: { title: "GSMC", content: "내용", files: [evidence] },
      }),
    ],
  ];

  const { scores, totalCount } = await fetchReviewedScores(filter);

  assert.equal(totalCount, 1);
  assert.equal(scores[0].status, "REJECTED");
  assert.equal(scores[0].rejectionReason, "분량 부족");
  assert.deepEqual(scores[0].files, [direct, evidence]);
});

test("결과가 없어도 전체 페이지는 1이다", async () => {
  pages = [];

  assert.deepEqual(await fetchReviewedScores(filter), { scores: [], totalCount: 0, totalPages: 1 });
});

test("제출 내용 검색은 모든 페이지에서 학생을 겹치지 않게 모은다", async () => {
  pages = [[item("1"), item("2")], [item("2")], [item("3")]];

  const ids = await fetchSubmissionMemberIds({ grade: 2, classNumber: null, keyword: "해커톤" });

  assert.deepEqual(ids, ["1", "2", "3"]);
  assert.deepEqual(inputs[0], { grade: 2, keyword: "해커톤", limit: 100, page: 0 });
  assert.equal(inputs.length, 3);
});
