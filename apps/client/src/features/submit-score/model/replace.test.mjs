// 실행: npm test -w client
import assert from "node:assert/strict";
import { test } from "node:test";
import { getReplaceableSubmissions } from "./replace.ts";

test("승인된 신청과 이전 승인은 교체 대상에 넣지 않는다", () => {
  const submissions = ["PENDING", "APPROVED", "REJECTED", "SUPERSEDED"].map((status) => ({
    id: status,
    status,
    categoryType: "TOPCIT",
  }));

  assert.deepEqual(
    getReplaceableSubmissions({ submissions }).map(({ id }) => id),
    ["PENDING", "REJECTED"],
  );
});
