const GRADE_OPTIONS = [1, 2] as const;
const CLASS_OPTIONS = [1, 2, 3, 4] as const;

// 학년과 반을 따로 고르지 않고 범위 하나를 바로 누르도록 만들어 둔다.
// classNumber가 null이면 학년 전체. 학년 단위 엑셀 내보내기도 이 칩으로 고른다.
export const CLASS_SCOPES: { grade: number; classNumber: number | null }[] = GRADE_OPTIONS.flatMap((grade) => [
  { grade, classNumber: null },
  ...CLASS_OPTIONS.map((classNumber) => ({ grade, classNumber })),
]);

export type StudentSort = "name" | "score" | "request";

export const SORT_OPTIONS: { value: StudentSort; label: string }[] = [
  { value: "name", label: "이름순" },
  { value: "score", label: "점수순" },
  { value: "request", label: "신청요청순" },
];

export type StudentListFilter = {
  grade: number | null;
  classNumber: number | null;
  name: string;
  sort: StudentSort;
};

export const INITIAL_FILTER: StudentListFilter = { grade: null, classNumber: null, name: "", sort: "name" };
