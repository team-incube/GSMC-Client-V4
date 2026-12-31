// 실행: npm test -w admin
import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesDocument } from "./matchesDocument.ts";

const document = {
  displayName: "TOPCIT_성적표_2105.pdf",
  studentName: "강도윤",
  studentNumber: "2105",
  documentType: "성적표",
  categoryName: "TOPCIT",
};

test("학번은 숫자로도, 화면에 보이는 형식으로도 찾는다", () => {
  assert.equal(matchesDocument(document, "2105"), true);
  assert.equal(matchesDocument(document, "2학년 1반 5번"), true);
  assert.equal(matchesDocument(document, "2학년 2반"), false);
});
