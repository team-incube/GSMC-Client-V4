import { Button } from "@repo/ui";

type PaginationProps = {
  // 1부터 시작
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="페이지" className="flex items-center justify-center gap-3 pt-6">
      <Button variant="secondary" size="md" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        이전
      </Button>
      <span className="text-[13px] leading-[19.5px] text-soft">
        {page} / {totalPages}
      </span>
      <Button variant="secondary" size="md" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        다음
      </Button>
    </nav>
  );
}
