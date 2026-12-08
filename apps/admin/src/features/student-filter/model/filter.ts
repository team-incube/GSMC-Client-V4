export type StudentListFilter = {
  grade: number | null;
  classNumber: number | null;
  name: string;
};

export const INITIAL_FILTER: StudentListFilter = { grade: null, classNumber: null, name: "" };
