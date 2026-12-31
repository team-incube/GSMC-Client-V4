import { CERTIFICATION_CATEGORIES } from "@repo/lib";

// shortcut: 서버 검색이 CategoryType을 하나만 받아 공인점수는 시험별로 고르게 한다, 목록을 받게 되면 다른 화면처럼 항목 단위로 합친다.
export const CATEGORY_TYPE_OPTIONS = CERTIFICATION_CATEGORIES.flatMap((category) => category.apiTypes);

export function getCategoryTypeLabel(type: string) {
  const category = CERTIFICATION_CATEGORIES.find(({ apiTypes }) => apiTypes.includes(type));
  if (!category || category.apiTypes.length === 1) return category?.name ?? type;
  return `${category.name} · ${type === "TOEIC_ACADEMY" ? "토익사관학교" : type}`;
}
