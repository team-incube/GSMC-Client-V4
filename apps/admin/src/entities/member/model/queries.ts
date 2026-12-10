import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMyHomeroom, saveMyHomeroom } from "../api/member";
import type { MyHomeroom } from "./types";

export const memberKeys = {
  myHomeroom: ["members", "me", "homeroom"] as const,
};

// 조회에 실패하면 담임 반 없이 학생 목록을 바로 보여 주도록 재시도하지 않는다.
export function useMyHomeroomQuery() {
  return useQuery({ queryKey: memberKeys.myHomeroom, queryFn: fetchMyHomeroom, retry: false });
}

// 학급을 저장한다. null은 '해당 없음'과 건너뛰기에 함께 쓴다(서버가 둘을 같게 저장한다). 응답으로 캐시를 바로 갱신한다.
export function useMyHomeroomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveMyHomeroom,
    onSuccess: (data: MyHomeroom) => queryClient.setQueryData(memberKeys.myHomeroom, data),
  });
}
