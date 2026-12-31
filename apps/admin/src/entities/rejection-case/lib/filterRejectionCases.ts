import type { RejectionCase, RejectionCaseParams } from "../model/types";

export function filterRejectionCases(
  cases: RejectionCase[],
  { category, keyword }: Pick<RejectionCaseParams, "category" | "keyword">,
) {
  const normalized = keyword.trim().toLowerCase();
  return cases.filter(
    (item) =>
      (category == null || item.category === category) &&
      (!normalized ||
        [item.activityName, item.reason, item.categoryName].some((text) => text?.toLowerCase().includes(normalized))),
  );
}
