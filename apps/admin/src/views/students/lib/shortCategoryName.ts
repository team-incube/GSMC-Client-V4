import { CERTIFICATION_CATEGORIES, type CertificationCategoryCode } from "@repo/lib";

const SHORT_NAME_BY_CODE = new Map(
  CERTIFICATION_CATEGORIES.map((config) => [config.code, config.shortName ?? config.name] as const),
);

// 그래프 축처럼 자리가 좁은 곳에서 쓰는 이름
export function shortCategoryName(code: CertificationCategoryCode): string {
  return SHORT_NAME_BY_CODE.get(code) ?? code;
}
