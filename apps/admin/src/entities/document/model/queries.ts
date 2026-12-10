import { useQuery } from "@tanstack/react-query";
import { fetchEvidenceDocuments } from "../api/document";
import type { EvidenceDocumentFilter } from "./types";

export const documentKeys = {
  all: ["evidence-document"] as const,
  list: (filter: EvidenceDocumentFilter) => [...documentKeys.all, "list", filter] as const,
};

export function useEvidenceDocumentsQuery(filter: EvidenceDocumentFilter, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: documentKeys.list(filter),
    queryFn: () => fetchEvidenceDocuments(filter),
    placeholderData: (previous) => previous,
  });
}
