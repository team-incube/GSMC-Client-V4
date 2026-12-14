// JLPT 급수·총점을 TOEIC 점수로 환산한다. 학교에서 전달받은 환산표(jlpt-toeic.js, 같은 이름의 엑셀)를 옮긴 것이다.
// 총점이 급수별 JLPT 구간에서 차지하는 위치만큼 TOEIC 구간을 선형 보간한 뒤 5점 단위로 반올림한다.
// 테스트에서 타입 제거만으로 불러오므로 다른 파일을 import하지 않는다.

export const JLPT_LEVELS = ["N1", "N2", "N3", "N4", "N5"] as const;
export type JlptLevel = (typeof JLPT_LEVELS)[number];

const TOEIC_SCORE_UNIT = 5;
const JLPT_MAX_SCORE = 180;

// [JLPT 하한, JLPT 상한, TOEIC 하한, TOEIC 상한]. 급수별로 하한 오름차순이다.
type Segment = readonly [number, number, number, number];

const SEGMENTS: Record<JlptLevel, readonly Segment[]> = {
  N1: [
    [100, 104, 785, 810],
    [105, 114, 815, 840],
    [115, 129, 845, 895],
    [130, 141, 900, 940],
    [142, 149, 945, 950],
    [150, 159, 955, 960],
    [160, 174, 965, 980],
    [175, 180, 985, 990],
  ],
  N2: [
    [90, 94, 550, 595],
    [95, 99, 600, 670],
    [100, 111, 675, 780],
    [112, 124, 785, 810],
    [125, 139, 815, 840],
    [140, 159, 845, 895],
    [160, 180, 900, 940],
  ],
  N3: [
    [95, 103, 450, 545],
    [104, 119, 550, 595],
    [120, 144, 600, 670],
    [145, 180, 675, 780],
  ],
  N4: [
    [90, 114, 225, 325],
    [115, 144, 330, 445],
    [145, 180, 450, 545],
  ],
  N5: [
    [0, 79, 10, 115],
    [80, 109, 120, 160],
    [110, 149, 165, 220],
    [150, 180, 225, 325],
  ],
};

// 환산표가 시작되는 총점. 이보다 낮으면(불합격) 대응하는 TOEIC 구간이 없다.
export function jlptMinScore(level: JlptLevel) {
  return SEGMENTS[level][0][0];
}

// 환산한 TOEIC 점수를 돌려준다. 환산표 밖(기준 미만, 0~180 밖, 소수)이면 null이다.
export function convertJlptToToeic(level: JlptLevel, score: number) {
  if (!Number.isInteger(score) || score < 0 || score > JLPT_MAX_SCORE) return null;
  const segment = SEGMENTS[level].find(([low, high]) => score >= low && score <= high);
  if (!segment) return null;
  const [low, high, toeicLow, toeicHigh] = segment;
  const toeic = toeicLow + ((score - low) * (toeicHigh - toeicLow)) / (high - low);
  // 양수라 엑셀 ROUND(x/5,0)*5와 같다(0.5는 올림).
  return Math.round(toeic / TOEIC_SCORE_UNIT) * TOEIC_SCORE_UNIT;
}
