const MAX_CONCURRENT_REQUESTS = 4;

// 0부터 시작하는 페이지를 끝까지 이어 받는다. 한 번에 보내는 요청 수를 제한하고, 취소되거나 isDone이 true를 주면
// 남은 페이지는 요청하지 않는다.
export async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<{ items: T[]; totalPages: number }>,
  signal?: AbortSignal,
  isDone?: (items: T[]) => boolean,
): Promise<T[]> {
  const first = await fetchPage(0);
  const items = [...first.items];
  for (let start = 1; start < first.totalPages && !isDone?.(items); start += MAX_CONCURRENT_REQUESTS) {
    signal?.throwIfAborted();
    const count = Math.min(MAX_CONCURRENT_REQUESTS, first.totalPages - start);
    const results = await Promise.all(Array.from({ length: count }, (_, i) => fetchPage(start + i)));
    items.push(...results.flatMap((result) => result.items));
  }
  return items;
}
