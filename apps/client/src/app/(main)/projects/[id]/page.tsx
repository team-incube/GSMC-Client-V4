import { ProjectDetailPage } from "@/views/project-detail";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { from } = await searchParams;
  return <ProjectDetailPage projectId={id} fromMain={from === "main"} />;
}
