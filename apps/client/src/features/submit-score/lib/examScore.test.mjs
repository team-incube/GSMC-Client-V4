// 실행: npm test -w client (Node 22.18+ 의 TypeScript 타입 제거 기능 사용)
import assert from "node:assert/strict";
import { test } from "node:test";
import { LANGUAGE_EXAM_MAX_SCORES, LANGUAGE_EXAM_MIN_SCORES } from "../model/constants.ts";
import { parseExamScore } from "./examScore.ts";
import { convertJlptToToeic } from "./jlptToeic.ts";

// 제출·수정 폼이 시험 종류별로 쓰는 것과 같은 범위로 총점을 읽는다.
const parseLanguageScore = (examType, value) =>
  parseExamScore(value, LANGUAGE_EXAM_MAX_SCORES[examType], LANGUAGE_EXAM_MIN_SCORES[examType]);

test("JLPT는 0점을 받아 N5 0점을 TOEIC 10점으로 환산한다", () => {
  const examScore = parseLanguageScore("JLPT", "0");
  assert.equal(examScore, 0);
  assert.equal(convertJlptToToeic("N5", examScore), 10);
});

test("JLPT 0점은 N5 밖에서는 기준 미만으로 걸러진다", () => {
  assert.equal(convertJlptToToeic("N1", parseLanguageScore("JLPT", "0")), null);
});

test("JLPT는 180점까지만 받는다", () => {
  assert.equal(parseLanguageScore("JLPT", "180"), 180);
  assert.equal(parseLanguageScore("JLPT", "181"), null);
});

test("TOEIC·JPT는 기존처럼 1점부터 받는다", () => {
  assert.equal(parseLanguageScore("TOEIC", "0"), null);
  assert.equal(parseLanguageScore("JPT", "0"), null);
  assert.equal(parseLanguageScore("TOEIC", "1"), 1);
  assert.equal(parseLanguageScore("TOEIC", "990"), 990);
});

test("최소 점수를 주지 않으면 1점부터 받는다", () => {
  assert.equal(parseExamScore("0", 1000), null);
  assert.equal(parseExamScore("1", 1000), 1);
  assert.equal(parseExamScore("", 1000), null);
  assert.equal(parseExamScore("1.5", 1000), null);
});
