import type { PendingRequestTimes } from "@/entities/score";
import type { Student } from "@/entities/student";
import type { StudentSort } from "@/features/student-filter";

export function sortStudents(
  students: Student[],
  sort: StudentSort,
  requestTimes?: PendingRequestTimes,
): Student[] {
  if (sort === "name") return [...students].sort((a, b) => a.name.localeCompare(b.name, "ko"));

  if (sort === "score") {
    // 높은 점수부터. 점수를 불러오지 못한 학생은 맨 뒤로 보낸다.
    return [...students].sort((a, b) => {
      if (a.totalScore == null && b.totalScore == null) return 0;
      if (a.totalScore == null) return 1;
      if (b.totalScore == null) return -1;
      return b.totalScore - a.totalScore;
    });
  }

  // 신청요청순: 최근 신청 시각부터. 심사 대기가 없는 학생은 맨 뒤로 보낸다.
  return [...students].sort((a, b) => (requestTimes?.get(b.id) ?? -1) - (requestTimes?.get(a.id) ?? -1));
}
