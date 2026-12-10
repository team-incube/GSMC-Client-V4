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
