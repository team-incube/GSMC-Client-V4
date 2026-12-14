// 테스트에서 타입 제거만으로 불러오므로 다른 파일을 import하지 않는다.

// minScore~maxScore 사이 정수면 숫자를, 아니면 null을 돌려준다.
export function parseExamScore(value: string, maxScore: number, minScore = 1) {
  if (!/^\d{1,4}$/.test(value)) return null;
  const score = Number(value);
  return score >= minScore && score <= maxScore ? score : null;
}
