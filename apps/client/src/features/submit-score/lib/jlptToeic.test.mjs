// 실행: npm test -w client (Node 22.18+ 의 TypeScript 타입 제거 기능 사용)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JLPT_LEVELS, convertJlptToToeic, jlptMinScore } from "./jlptToeic.ts";

// 환산기 엑셀 "점수별 일람" 시트의 값(급수별 0~180점). null은 기준표에 대응 구간이 없는 점수다.
const EXPECTED = JSON.parse(readFileSync(new URL("./jlptToeic.expected.json", import.meta.url), "utf8"));

test("급수별 0~180점 전체가 환산기 엑셀 점수별 일람과 같다", () => {
  for (const level of JLPT_LEVELS) {
    assert.equal(EXPECTED[level].length, 181);
    EXPECTED[level].forEach((expected, score) => {
      assert.equal(convertJlptToToeic(level, score), expected, `${level} ${score}점`);
    });
  }
});

test("구간 경곗값은 환산표의 TOEIC 경곗값과 같다", () => {
  assert.equal(convertJlptToToeic("N1", 100), 785);
  assert.equal(convertJlptToToeic("N1", 180), 990);
  assert.equal(convertJlptToToeic("N2", 112), 785);
  assert.equal(convertJlptToToeic("N2", 120), 800);
  assert.equal(convertJlptToToeic("N3", 180), 780);
  assert.equal(convertJlptToToeic("N5", 0), 10);
});

test("기준표 미만 점수는 환산하지 않는다", () => {
  assert.equal(convertJlptToToeic("N1", 99), null);
  assert.equal(convertJlptToToeic("N2", 89), null);
  assert.equal(convertJlptToToeic("N4", 89), null);
  assert.equal(jlptMinScore("N1"), 100);
  assert.equal(jlptMinScore("N3"), 95);
  assert.equal(jlptMinScore("N5"), 0);
});

test("0~180 밖이거나 소수인 점수는 환산하지 않는다", () => {
  assert.equal(convertJlptToToeic("N1", 181), null);
  assert.equal(convertJlptToToeic("N5", -1), null);
  assert.equal(convertJlptToToeic("N2", 120.5), null);
  assert.equal(convertJlptToToeic("N2", Number.NaN), null);
});
