import { useQuery } from "@tanstack/react-query";
import { fetchAllEvidenceDocuments, fetchEvidenceDocuments } from "../api/document";
import type { EvidenceDocumentConditions, EvidenceDocumentFilter } from "./types";

export const documentKeys = {
  all: ["evidence-document"] as const,
  list: (filter: EvidenceDocumentFilter) => [...documentKeys.all, "list", filter] as const,
  full: (conditions: EvidenceDocumentConditions) => [...documentKeys.all, "full", conditions] as const,
};

export function useEvidenceDocumentsQuery(filter: EvidenceDocumentFilter, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: documentKeys.list(filter),
    queryFn: () => fetchEvidenceDocuments(filter),
    placeholderData: (previous) => previous,
  });
}

export function useAllEvidenceDocumentsQuery(
  conditions: EvidenceDocumentConditions,
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    enabled,
    queryKey: documentKeys.full(conditions),
    queryFn: ({ signal }) => fetchAllEvidenceDocuments(conditions, signal),
    placeholderData: (previous) => previous,
  });
}
