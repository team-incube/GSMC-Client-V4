import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { apiClient } from "@repo/lib";
import { matchesDocument } from "../lib/matchesDocument.ts";
import { fetchAllEvidenceDocuments } from "./document.ts";

const conditions = { grade: 2, classNumber: null, categoryCode: null, documentType: null, scoreStatus: "PENDING" };
const item = (id, documentType = "성적표") => ({
  file: { id, displayName: `TOEIC_${documentType}_2105.pdf`, documentType, downloadUri: "" },
  scoreStatus: "PENDING",
  categoryKoreanName: "TOEIC",
  name: "강도윤",
  grade: 2,
  classNumber: 1,
  number: 5,
});
const originalAdapter = apiClient.defaults.adapter;
let pages;
let inputs;
let inFlight;
let maxInFlight;

beforeEach(() => {
  pages = [[item("1"), item("2")], [item("2"), item("3", "상장")]];
  inputs = [];
  inFlight = 0;
  maxInFlight = 0;
  apiClient.defaults.adapter = async (config) => {
    const { input } = JSON.parse(config.data).variables;
    inputs.push(input);
    maxInFlight = Math.max(maxInFlight, ++inFlight);
    await new Promise((resolve) => setTimeout(resolve, 1));
    inFlight -= 1;
    const evidenceDocuments = { items: pages[input.page], totalPages: pages.length, totalElements: pages.flat().length };
    const data = { data: { evidenceDocuments } };
    return { status: 200, statusText: "200", data, headers: {}, config };
  };
});

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
});

test("조건을 유지한 채 모든 페이지를 받고 겹친 파일은 한 번만 남긴다", async () => {
  const documents = await fetchAllEvidenceDocuments(conditions);

  assert.deepEqual(inputs, [0, 1].map((page) => ({ grade: 2, scoreStatus: "PENDING", limit: 100, page })));
  assert.deepEqual(documents.map((document) => document.fileId), ["1", "2", "3"]);
});

test("페이지가 많아도 한 번에 4개까지만 요청하고 순서를 지킨다", async () => {
  pages = Array.from({ length: 11 }, (_, i) => [item(String(i))]);

  const documents = await fetchAllEvidenceDocuments(conditions);

  assert.equal(maxInFlight, 4);
  assert.equal(inputs.length, 11);
  assert.deepEqual(documents.map((document) => document.fileId), pages.map((_, i) => String(i)));
});

test("조건이 바뀌어 취소되면 남은 페이지를 요청하지 않는다", async () => {
  pages = Array.from({ length: 11 }, (_, i) => [item(String(i))]);
  const controller = new AbortController();

  const result = fetchAllEvidenceDocuments(conditions, controller.signal);
  controller.abort();

  await assert.rejects(result, { name: "AbortError" });
  assert.equal(inputs.length, 1);
});

test("공인점수로 거르면 묶인 시험 종류를 모두 보낸다", async () => {
  await fetchAllEvidenceDocuments({ ...conditions, categoryCode: "LANGUAGE_SCORE" });

  assert.deepEqual(inputs[0].categoryTypes, ["TOEIC", "JPT", "JLPT", "TOEIC_ACADEMY"]);
});

test("파일 이름·학생·서류 종류로 찾는다", async () => {
  const documents = await fetchAllEvidenceDocuments(conditions);
  const search = (keyword) => documents.filter((document) => matchesDocument(document, keyword)).map((it) => it.fileId);

  assert.deepEqual(search("상장"), ["3"]);
  assert.deepEqual(search("toeic"), ["1", "2", "3"]);
  assert.deepEqual(search("도윤"), ["1", "2", "3"]);
  assert.deepEqual(search("없는 서류"), []);
});
