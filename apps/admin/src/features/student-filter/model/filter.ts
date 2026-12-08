const GRADE_OPTIONS = [1, 2] as const;
const CLASS_OPTIONS = [1, 2, 3, 4] as const;

// 학년과 반을 따로 고르지 않고 학급 하나를 바로 누르도록 모든 조합을 만들어 둔다.
export const CLASS_GROUPS = GRADE_OPTIONS.flatMap((grade) =>
  CLASS_OPTIONS.map((classNumber) => ({ grade, classNumber })),
);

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
