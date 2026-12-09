// 타입만 가져온다. 테스트가 Node로 이 파일을 직접 실행하므로 확장자 없는 값 import를 두지 않는다.
import type { Faq, FaqCategory } from "./faqs";

// 예전 분류 이름으로 검색해도 해당 분류의 질문이 나오도록 한다.
const CATEGORY_ALIASES: Record<FaqCategory, string[]> = {
  "기본 안내": [],
  "자격증·어학": ["누적 점수"],
  "교내외 활동 점수": ["당해 연도 점수"],
  "서비스 이용": ["GSMC 이용"],
  "기간·활용": ["운영 기간"],
};

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const HANGUL_FIRST = 0xac00; // '가'
const HANGUL_COUNT = 11172; // '가'~'힣'
const JUNG_JONG_COUNT = 21 * 28;
const JONG_COUNT = 28;

// 일치 방식별 점수. 정확할수록 높다.
const SCORE = { wordStart: 100, contains: 70, jamoStart: 60, choseongStart: 50, typo: 40 } as const;
// 필드별 가중치. 답변은 길어서 정확 일치만 본다.
const WEIGHT = { question: 3, keyword: 3, answer: 1, categoryAlias: 1 } as const;

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");
}

function toWords(text: string): string[] {
  return text.split(/[\s·,.?!/()‘’"']+/).map(normalize).filter(Boolean);
}

function mapSyllables(text: string, toParts: (cho: number, jung: number, jong: number) => string): string {
  return Array.from(text, (char) => {
    const offset = char.charCodeAt(0) - HANGUL_FIRST;
    if (offset < 0 || offset >= HANGUL_COUNT) return char;
    return toParts(
      Math.floor(offset / JUNG_JONG_COUNT),
      Math.floor((offset % JUNG_JONG_COUNT) / JONG_COUNT),
      offset % JONG_COUNT,
    );
  }).join("");
}

// '토익' → 'ㅌㅗㅇㅣㄱ'. 입력 중인 글자('토이')와 오타를 자모 단위로 비교하기 위해 쓴다.
export function toJamo(text: string): string {
  return mapSyllables(text, (cho, jung, jong) => CHO[cho] + JUNG[jung] + (jong ? JONG[jong] : ""));
}

// '토익' → 'ㅌㅇ'
export function toChoseong(text: string): string {
  return mapSyllables(text, (cho) => CHO[cho]);
}

// 이웃한 두 글자 자리바꿈('toiec')도 1로 센다.
function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

type Term = { text: string; jamo: string; choseongOnly: boolean };

function toTerm(word: string): Term {
  return { text: word, jamo: toJamo(word), choseongOnly: /^[ㄱ-ㅎ]+$/.test(word) };
}

function exactScore(text: string, term: Term): number {
  if (toWords(text).some((word) => word.startsWith(term.text))) return SCORE.wordStart;
  return normalize(text).includes(term.text) ? SCORE.contains : 0;
}

function fullScore(text: string, term: Term): number {
  const exact = exactScore(text, term);
  if (exact) return exact;

  const words = toWords(text);
  if (term.choseongOnly) {
    return words.some((word) => toChoseong(word).startsWith(term.text)) ? SCORE.choseongStart : 0;
  }
  const wordJamos = words.map(toJamo);
  if (wordJamos.some((jamo) => jamo.startsWith(term.jamo))) return SCORE.jamoStart;

  // 자모 4개 미만('토')은 엉뚱한 결과가 많고, 숫자('3학년'↔'1학년')는 한 글자 차이도 다른 뜻이라 오타를 허용하지 않는다.
  if (term.jamo.length < 4 || /\d/.test(term.text)) return 0;
  const maxDistance = term.jamo.length < 8 ? 1 : 2;
  const best = Math.min(
    ...wordJamos.flatMap((jamo) => [
      editDistance(term.jamo, jamo),
      editDistance(term.jamo, jamo.slice(0, term.jamo.length)),
    ]),
  );
  return best <= maxDistance ? SCORE.typo : 0;
}

function termScore(faq: Faq, term: Term): number {
  const keyword = Math.max(0, ...faq.keywords.map((keyword) => fullScore(keyword, term)));
  const alias = Math.max(0, ...CATEGORY_ALIASES[faq.category].map((alias) => exactScore(alias, term)));
  return (
    fullScore(faq.question, term) * WEIGHT.question +
    keyword * WEIGHT.keyword +
    exactScore(faq.answer, term) * WEIGHT.answer +
    alias * WEIGHT.categoryAlias
  );
}

// 띄어쓴 단어가 모두 맞는 질문만 남기고 관련도 순으로 정렬한다. 빈 검색어면 그대로 돌려준다.
export function searchFaqs(faqs: Faq[], rawQuery: string): Faq[] {
  const terms = toWords(rawQuery).map(toTerm);
  if (terms.length === 0) return faqs;

  return faqs
    .map((faq) => {
      const scores = terms.map((term) => termScore(faq, term));
      return { faq, total: scores.every((score) => score > 0) ? scores.reduce((a, b) => a + b, 0) : 0 };
    })
    .filter(({ total }) => total > 0)
    .sort((a, b) => b.total - a.total)
    .map(({ faq }) => faq);
}
