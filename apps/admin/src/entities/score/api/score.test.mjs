// 실행: npm test -w admin
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { apiClient } from "@repo/lib";
import { fetchRecentReviews, fetchReviewedScores, fetchSubmissionMatches } from "./score.ts";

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
    reviewedAt: null,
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

test("최근 심사는 순서가 확정되면 남은 페이지를 받지 않는다", async () => {
  const at = (day) => ({ reviewedAt: day, updatedAt: day });
  const recent = Array.from({ length: 50 }, (_, i) => item("1", { scoreId: `r${i}`, ...at("2026-12-30T09:00:00") }));
  pages = [[...recent, item("1", { scoreId: "old", ...at("2026-12-01T09:00:00") })], [item("1", { scoreId: "older" })]];

  const scores = await fetchRecentReviews(filter);

  assert.equal(scores.length, 50);
  assert.equal(scores.some(({ scoreId }) => scoreId === "old"), false);
  assert.equal(inputs.length, 1);
  assert.equal(inputs[0].limit, 100);
});

test("최근 심사가 부족하면 끝 페이지까지 받아 심사 시각순으로 돌려준다", async () => {
  pages = [
    [item("1", { scoreId: "a", reviewedAt: "2026-12-01T09:00:00", updatedAt: "2026-12-31T09:00:00" })],
    [item("1", { scoreId: "b", reviewedAt: "2026-12-30T09:00:00", updatedAt: "2026-12-30T09:00:00" })],
    [item("1", { scoreId: "c", reviewedAt: null })],
  ];

  assert.deepEqual((await fetchRecentReviews(filter)).map(({ scoreId }) => scoreId), ["b", "a"]);
  assert.equal(inputs.length, 3);
});

test("제출 내용 검색은 모든 페이지에서 점수와 학생을 모은다", async () => {
  pages = [[item("1", { scoreId: "11" }), item("2", { scoreId: "21" })], [item("2", { scoreId: "22" })], []];

  const matches = await fetchSubmissionMatches({ grade: 2, classNumber: null, keyword: "해커톤" });

  assert.deepEqual(matches, [
    { scoreId: "11", memberId: "1" },
    { scoreId: "21", memberId: "2" },
    { scoreId: "22", memberId: "2" },
  ]);
  assert.deepEqual(inputs[0], { grade: 2, keyword: "해커톤", limit: 100, page: 0 });
  assert.equal(inputs.length, 3);
});
