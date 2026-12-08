import type { Homeroom, MyHomeroom } from "../model/types";

// shortcut: 서버 API(GSMC-Server-V4#334)가 없어 메모리에만 저장한다. 새로고침하면 초기화된다. 서버가 나오면 graphqlRequest로 교체한다.
let myHomeroom: MyHomeroom = { homeroom: null, prompted: false };

export async function fetchMyHomeroom(): Promise<MyHomeroom> {
  return myHomeroom;
}

// 담임 학급을 저장한다. null이면 '해당 없음'.
export async function saveMyHomeroom(homeroom: Homeroom | null): Promise<MyHomeroom> {
  myHomeroom = { homeroom, prompted: true };
  return myHomeroom;
}

// 입력하지 않고 건너뛴다. 입력 화면을 다시 띄우지 않도록 본 것으로만 표시한다.
export async function skipMyHomeroom(): Promise<MyHomeroom> {
  myHomeroom = { ...myHomeroom, prompted: true };
  return myHomeroom;
}
