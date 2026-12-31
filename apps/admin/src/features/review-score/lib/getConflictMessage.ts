import { GraphqlRequestError } from "@repo/lib";

// 다른 교사의 처리나 학생의 수정으로 심사할 수 없게 됐을 때 서버가 준 안내 문구. 다른 실패면 null이다.
export const getConflictMessage = (error: unknown) =>
  error instanceof GraphqlRequestError && error.code === "CONFLICT" ? error.message : null;
