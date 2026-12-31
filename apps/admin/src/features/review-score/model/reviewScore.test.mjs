// 실행: npm test -w admin
// 실제 mutation 옵션 → approveScore/rejectScore → graphqlRequest → apiClient 흐름을 그대로 타고, HTTP 전송만 가짜 어댑터로 바꾼다.
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { MutationObserver, QueryClient, QueryObserver } from "@tanstack/react-query";
import { apiClient } from "@repo/lib";
import { rankingKeys } from "@/entities/ranking";
import { cancelReviewMutationOptions } from "./cancelReview.ts";
import { reviewScoreMutationOptions } from "./reviewScore.ts";

const item = (scoreId) => ({ categoryType: "AWARD", categoryKoreanName: "수상", member: { id: "1" }, score: { scoreId } });
const pendingKey = (grade) => ["scores", "pending", { grade, classNumber: null }];
const studentsKey = ["students", "list", { grade: null }];
const documentsKey = ["evidence-document", "list", { scoreStatus: "PENDING" }];
const reviewedKey = ["scores", "reviewed", { status: null, page: 1 }];
const submissionMatchesKey = ["scores", "submission-matches", { keyword: "해커톤" }];
const recentKey = ["scores", "recent", { status: null }];
const rejectionCasesKey = ["rejection-case", "list", 2026];
const rankingKey = [...rankingKeys.all, "list"];

let queryClient;
let requests;
let respond;
const originalAdapter = apiClient.defaults.adapter;

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(pendingKey(null), [item("1"), item("2"), item("3")]);
  queryClient.setQueryData(pendingKey(2), [item("2"), item("3")]);
  queryClient.setQueryData(studentsKey, []);
  queryClient.setQueryData(documentsKey, { documents: [], totalCount: 0, totalPages: 1 });
  queryClient.setQueryData(rejectionCasesKey, []);
  queryClient.setQueryData(reviewedKey, { scores: [], totalCount: 0, totalPages: 1 });
  queryClient.setQueryData(submissionMatchesKey, []);
  queryClient.setQueryData(recentKey, []);
  queryClient.setQueryData(rankingKey, []);
  requests = [];
  respond = () => ({ status: 200, data: { data: { result: true } } });
  apiClient.defaults.adapter = async (config) => {
    const body = JSON.parse(config.data);
    requests.push({ url: config.url, body });
    const { status, data } = respond(body);
    const response = { status, statusText: String(status), data, headers: {}, config };
    if (status >= 400) throw Object.assign(new Error(`HTTP ${status}`), { isAxiosError: true, response, config });
    return response;
  };
});

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  queryClient.clear();
});

// ReviewScoreModal처럼 mutate 호출 단위 onSuccess/onError로 결과를 받는다.
function review(variables, options = reviewScoreMutationOptions(queryClient)) {
  const observer = new MutationObserver(queryClient, options);
  // 화면이 마운트된 상태처럼 구독해야 mutate 호출 단위 콜백이 불린다.
  const unsubscribe = observer.subscribe(() => {});
  return new Promise((resolve) => {
    observer
      .mutate(variables, {
        onSuccess: () => resolve("success"),
        onError: (error) => resolve(error),
      })
      .catch(() => {});
  }).finally(async () => {
    unsubscribe();
    // 결과 콜백은 무효화를 기다리지 않으므로 무효화가 끝나도록 한 박자 쉰다.
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}

// 화면에 떠 있는 목록처럼 구독하고, 다시 받은 횟수를 센다.
function watch(queryKey, fetchList) {
  const watched = { fetchCount: 0 };
  const queryFn = () => {
    watched.fetchCount += 1;
    return fetchList();
  };
  watched.stop = new QueryObserver(queryClient, { queryKey, queryFn, staleTime: Infinity }).subscribe(() => {});
  return watched;
}

const pendingIds = (grade) => queryClient.getQueryData(pendingKey(grade)).map((it) => it.score.scoreId);

test("승인에 성공하면 성공 콜백만 불리고 모든 심사 대기 목록에서 빠진다", async () => {
  assert.equal(await review({ scoreId: "2", version: 3, decision: "approve" }), "success");

  assert.equal(requests.length, 1);
  assert.equal(requests[0].url, "/graphql");
  assert.match(requests[0].body.query, /approveScore\(scoreId: \$scoreId, input: \$input\)/);
  assert.deepEqual(requests[0].body.variables, { scoreId: "2", input: { expectedStatus: "PENDING", expectedVersion: 3 } });
  assert.deepEqual(pendingIds(null), ["1", "3"]);
  assert.deepEqual(pendingIds(2), ["3"]);
  assert.equal(queryClient.getQueryState(studentsKey).isInvalidated, true);
});

test("반려에 성공하면 사유를 함께 보내고 목록에서 빠진다", async () => {
  assert.equal(await review({ scoreId: "1", version: 3, decision: "reject", reason: "증빙 서류 누락" }), "success");

  assert.match(requests[0].body.query, /rejectScore\(scoreId: \$scoreId, input: \$input\)/);
  assert.deepEqual(requests[0].body.variables, {
    scoreId: "1",
    input: { rejectionReason: "증빙 서류 누락", expectedStatus: "PENDING", expectedVersion: 3 },
  });
  assert.deepEqual(pendingIds(null), ["2", "3"]);
});

test("심사하면 상태가 바뀌는 서류·반려 사례 목록도 다시 받게 한다", async () => {
  await review({ scoreId: "1", version: 3, decision: "reject", reason: "증빙 서류 누락" });

  assert.equal(queryClient.getQueryState(documentsKey).isInvalidated, true);
  assert.equal(queryClient.getQueryState(rejectionCasesKey).isInvalidated, true);
});

test("심사하면 완료 목록과 제출 내용 검색 결과도 다시 받게 한다", async () => {
  await review({ scoreId: "1", version: 3, decision: "approve" });

  assert.equal(queryClient.getQueryState(reviewedKey).isInvalidated, true);
  assert.equal(queryClient.getQueryState(recentKey).isInvalidated, true);
  assert.equal(queryClient.getQueryState(submissionMatchesKey).isInvalidated, true);
});

test("심사 전에 시작한 완료·최근 심사 조회가 늦게 끝나도 다시 받게 한다", async () => {
  for (const queryKey of [reviewedKey, recentKey]) {
    let finish;
    const queryFn = () => new Promise((resolve) => (finish = resolve));
    const stale = queryClient.fetchQuery({ queryKey, queryFn, staleTime: 0 }).catch(() => {});

    await review({ scoreId: "1", version: 3, decision: "approve" });
    finish("심사 전 목록");
    await stale;

    assert.notEqual(queryClient.getQueryData(queryKey), "심사 전 목록");
    assert.equal(queryClient.getQueryState(queryKey).isInvalidated, true);
  }
});

// #184: 성공 응답인데도 캐시 갱신에서 예외가 나 실패 토스트가 떴다.
test("연속으로 승인해도 매번 성공으로 끝난다", async () => {
  for (const scoreId of ["1", "2", "3"]) {
    assert.equal(await review({ scoreId, version: 3, decision: "approve" }), "success");
  }
  assert.deepEqual(pendingIds(null), []);
  assert.deepEqual(pendingIds(2), []);
});

test("서버가 GraphQL 에러를 주면 실패로 끝나고 목록은 그대로 둔다", async () => {
  respond = () => ({ status: 200, data: { data: null, errors: [{ message: "이미 처리된 점수", extensions: { code: "CONFLICT" } }] } });

  const result = await review({ scoreId: "1", version: 3, decision: "approve" });

  assert.equal(result.name, "GraphqlRequestError");
  assert.equal(result.code, "CONFLICT");
  assert.deepEqual(pendingIds(null), ["1", "2", "3"]);
});

test("서버 오류로 요청이 실패하면 실패로 끝나고 목록은 그대로 둔다", async () => {
  respond = () => ({ status: 500, data: {} });

  const result = await review({ scoreId: "1", version: 3, decision: "reject", reason: "사유" });

  assert.equal(result.response.status, 500);
  assert.deepEqual(pendingIds(null), ["1", "2", "3"]);
});

test("심사에 실패하면 보고 있는 목록을 다시 받는다", async () => {
  respond = () => ({ status: 200, data: { data: null, errors: [{ message: "바뀐 점수", extensions: { code: "CONFLICT" } }] } });
  const pending = watch(pendingKey(null), () => [item("2")]);

  await review({ scoreId: "1", version: 3, decision: "approve" });
  pending.stop();

  assert.equal(pending.fetchCount, 1);
  assert.deepEqual(pendingIds(null), ["2"]);
});

const cancelVariables = { scoreId: "1", status: "APPROVED", version: 5, reason: "잘못 승인함" };

test("심사를 취소하면 확인한 상태·버전과 사유를 보내고 관련 목록을 모두 다시 받게 한다", async () => {
  const recent = watch(recentKey, () => []);

  assert.equal(await review(cancelVariables, cancelReviewMutationOptions(queryClient)), "success");
  recent.stop();

  assert.match(requests[0].body.query, /cancelScoreReview\(scoreId: \$scoreId, input: \$input\)/);
  assert.deepEqual(requests[0].body.variables, {
    scoreId: "1",
    input: { expectedStatus: "APPROVED", expectedVersion: 5, reason: "잘못 승인함" },
  });
  assert.equal(recent.fetchCount, 1);
  for (const key of [pendingKey(null), reviewedKey, studentsKey, rankingKey, documentsKey, rejectionCasesKey]) {
    assert.equal(queryClient.getQueryState(key).isInvalidated, true, key.join());
  }
});

test("목록을 다시 받는 중이어도 취소 결과를 바로 알리고 취소한 건은 목록에서 뺀다", { timeout: 1000 }, async () => {
  queryClient.setQueryData(reviewedKey, { scores: [{ scoreId: "1" }, { scoreId: "2" }], totalCount: 22, totalPages: 2 });
  queryClient.setQueryData(recentKey, [{ scoreId: "2" }, { scoreId: "1" }]);
  const recent = watch(recentKey, () => new Promise(() => {}));

  assert.equal(await review(cancelVariables, cancelReviewMutationOptions(queryClient)), "success");
  recent.stop();

  assert.equal(recent.fetchCount, 1);
  assert.deepEqual(queryClient.getQueryData(recentKey), [{ scoreId: "2" }]);
  assert.deepEqual(queryClient.getQueryData(reviewedKey), { scores: [{ scoreId: "2" }], totalCount: 21, totalPages: 2 });
});

test("목록을 다시 받는 중이어도 심사 실패를 바로 알린다", { timeout: 1000 }, async () => {
  respond = () => ({ status: 500, data: {} });
  const pending = watch(pendingKey(null), () => new Promise(() => {}));

  const result = await review({ scoreId: "1", version: 3, decision: "approve" });
  pending.stop();

  assert.equal(result.response.status, 500);
});
