// 실행: npm test -w @repo/faq (Node 22.18+ 의 TypeScript 타입 제거 기능 사용)
import assert from "node:assert/strict";
import { test } from "node:test";
import { FAQS } from "./faqs.ts";
import { searchFaqs, toChoseong, toJamo } from "./search.ts";

const top = (query) => searchFaqs(FAQS, query)[0]?.question;
const questions = (query) => searchFaqs(FAQS, query).map((faq) => faq.question);
const TOEIC = "TOEIC·JPT·JLPT는 어떻게 반영되나요?";
const NCS = "직업기초능력 점수는 어떻게 반영되나요?";

test("자모·초성 분해", () => {
  assert.equal(toJamo("토익"), "ㅌㅗㅇㅣㄱ");
  assert.equal(toChoseong("토익 A"), "ㅌㅇ A");
});

test("빈 검색어는 전체를 원래 순서로", () => {
  assert.deepEqual(searchFaqs(FAQS, "  "), FAQS);
});

test("대소문자 무시", () => {
  assert.equal(top("toeic"), TOEIC);
  assert.equal(top("TOEIC"), TOEIC);
});

test("띄어쓴 여러 단어는 모두 맞는 질문만", () => {
  assert.equal(top("토익 점수"), "TOEIC 사관 학교도 점수가 있나요?"); // 질문에 두 단어가 다 있음
  assert.ok(questions("토익 점수").includes(TOEIC));
  assert.equal(top("직기초 등급"), NCS);
  assert.deepEqual(searchFaqs(FAQS, "토익 봉사"), []);
});

test("동의어·한영 표기", () => {
  assert.equal(top("토익"), TOEIC);
  assert.ok(questions("어학").includes(TOEIC));
  assert.equal(top("엔씨에스"), NCS);
  assert.equal(top("ncs"), NCS);
});

test("부분 입력", () => {
  assert.equal(top("토"), TOEIC);
  assert.equal(top("토이"), TOEIC);
});

test("오타", () => {
  assert.equal(top("토잇"), TOEIC);
  assert.equal(top("toiec"), TOEIC);
  assert.equal(top("자격쯩"), "어떤 자격증이 인정되나요?");
  assert.ok(questions("자격쯩").length <= 3);
});

test("숫자는 오타로 보지 않음", () => {
  const PERIOD = "2026학년도 활동 인정 마감기한은 언제인가요?";
  assert.equal(top("3학년"), PERIOD);
  assert.ok(!questions("3학년").includes("1학년 모의 TOEIC도 인정되나요?"));
  assert.ok(!questions("2학년").includes("1학년 모의 TOEIC도 인정되나요?"));
});

test("초성", () => {
  assert.equal(top("ㅌㅇ"), TOEIC);
  assert.equal(top("ㅂㅅ"), "봉사활동은 어떻게 반영되나요?");
  assert.ok(questions("ㄱ").length < FAQS.length);
});

test("예전 분류 이름으로도 검색", () => {
  assert.ok(questions("누적 점수").includes("어떤 자격증이 인정되나요?"));
  assert.ok(questions("당해 연도 점수").includes("팀 프로젝트는 누가 제출하나요?"));
});

test("결과 없음", () => {
  assert.deepEqual(searchFaqs(FAQS, "qwerzxcv"), []);
});
