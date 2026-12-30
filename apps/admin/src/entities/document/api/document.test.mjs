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
const pages = [[item("1"), item("2")], [item("2"), item("3", "상장")]];
const originalAdapter = apiClient.defaults.adapter;
let inputs;

beforeEach(() => {
  inputs = [];
  apiClient.defaults.adapter = async (config) => {
    const { input } = JSON.parse(config.data).variables;
    inputs.push(input);
    const data = { data: { evidenceDocuments: { items: pages[input.page], totalPages: 2, totalElements: 3 } } };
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
