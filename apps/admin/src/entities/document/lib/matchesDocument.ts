import { formatStudentNumber } from "@repo/lib";
import type { EvidenceDocument } from "../model/types";

export function matchesDocument(document: EvidenceDocument, keyword: string) {
  return [
    document.displayName,
    document.studentName,
    document.studentNumber,
    formatStudentNumber(document.studentNumber),
    document.documentType,
    document.categoryName,
  ].some((text) => text.toLowerCase().includes(keyword));
}
