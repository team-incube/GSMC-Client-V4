import type { Homeroom, MyHomeroom } from "../model/types";

// shortcut: 서버 API(GSMC-Server-V4#334)가 없어 sessionStorage에만 저장한다. 탭을 닫으면 사라진다. 서버가 나오면 graphqlRequest로 교체한다.
const STORAGE_KEY = "gsmc:my-homeroom";
const EMPTY: MyHomeroom = { homeroom: null, prompted: false };

function read(): MyHomeroom {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as MyHomeroom) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(value: MyHomeroom): MyHomeroom {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // 저장소를 못 쓰는 환경이면 이번 화면에서만 반영된다.
  }
  return value;
}

export async function fetchMyHomeroom(): Promise<MyHomeroom> {
  return read();
}

// 담임 학급을 저장한다. null이면 '해당 없음'.
export async function saveMyHomeroom(homeroom: Homeroom | null): Promise<MyHomeroom> {
  return write({ homeroom, prompted: true });
}

// 입력하지 않고 건너뛴다. 입력 화면을 다시 띄우지 않도록 본 것으로만 표시한다.
export async function skipMyHomeroom(): Promise<MyHomeroom> {
  return write({ ...read(), prompted: true });
}
