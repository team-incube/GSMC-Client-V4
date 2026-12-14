import { ProjectWritePage } from "@/views/project-write";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  // 제출 뒤 다음 프로젝트 작성 화면으로 넘어올 때 이전 프로젝트의 입력·상태가 남지 않도록 새로 그린다.
  return <ProjectWritePage key={id} projectId={id} fromMain={from === "main"} />;
}
