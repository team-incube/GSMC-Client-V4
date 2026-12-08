import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMyHomeroom, saveMyHomeroom, skipMyHomeroom } from "../api/member";
import type { Homeroom, MyHomeroom } from "./types";

export const memberKeys = {
  myHomeroom: ["members", "me", "homeroom"] as const,
};

export function useMyHomeroomQuery() {
  return useQuery({ queryKey: memberKeys.myHomeroom, queryFn: fetchMyHomeroom });
}

// 저장(학급 또는 '해당 없음')과 건너뛰기를 함께 다룬다. 응답으로 캐시를 바로 갱신한다.
export function useMyHomeroomMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { skip: true } | { homeroom: Homeroom | null }) =>
      "skip" in input ? skipMyHomeroom() : saveMyHomeroom(input.homeroom),
    onSuccess: (data: MyHomeroom) => queryClient.setQueryData(memberKeys.myHomeroom, data),
  });
}
