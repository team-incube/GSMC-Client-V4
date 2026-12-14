import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { GraphqlRequestError } from "@repo/lib";
import { certificationKeys } from "@/entities/certification";
import { canWriteProject, myProjectsQueryOptions, projectKeys, submitProjectParticipation } from "@/entities/project";

const SUBMIT_ERROR_MESSAGE = "제출하지 못했습니다. 잠시 후 다시 시도해 주세요.";
const USER_FACING_ERROR_CODES = new Set(["BAD_REQUEST", "CONFLICT", "NOT_FOUND", "FORBIDDEN"]);

function getSubmitErrorMessage(error: Error) {
  if (error instanceof GraphqlRequestError && USER_FACING_ERROR_CODES.has(error.code) && error.message) {
    return error.message;
  }
  return SUBMIT_ERROR_MESSAGE;
}

type SubmitProjectOptions = {
  // 더 작성할 프로젝트가 없을 때 돌아갈 상세 주소
  detailHref: string;
  fromMain: boolean;
};

export function useSubmitProjectMutation({ detailHref, fromMain }: SubmitProjectOptions) {
  const queryClient = useQueryClient();
  const router = useRouter();

  // 프로젝트는 여러 개를 이어서 작성하는 경우가 많아, 아직 작성할 수 있는 프로젝트가 남아 있으면 그 작성 화면으로 넘어간다.
  // 목록을 다시 받지 못하면 지금처럼 상세로 돌아간다.
  const findNextProjectId = async (submittedId: string) => {
    try {
      const projects = await queryClient.fetchQuery(myProjectsQueryOptions);
      return projects.find((project) => project.id !== submittedId && canWriteProject(project.status))?.id;
    } catch {
      return undefined;
    }
  };

  return useMutation({
    mutationFn: submitProjectParticipation,
    onSuccess: async (_, { projectId }) => {
      const nextId = await findNextProjectId(projectId);
      if (nextId) {
        toast.success("프로젝트를 제출했습니다. 다음 프로젝트를 이어서 작성해 주세요.");
        router.replace(`/projects/${nextId}/write${fromMain ? "?from=main" : ""}`);
        return;
      }
      toast.success("프로젝트를 제출했습니다.");
      router.replace(detailHref);
    },
    onError: (error) => toast.error(getSubmitErrorMessage(error)),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.all }),
        queryClient.invalidateQueries({ queryKey: certificationKeys.all }),
      ]),
  });
}
