import { isAxiosError } from "axios";
import { fetchAuthorizationUrl, signin, signout } from "./auth";
import { handleUnauthenticated, saveAuthTokens } from "./tokenStorage";
import type { UserRole } from "./types";

const OAUTH_STATE_KEY = "datagsm_oauth_state";
// 인가 URL의 origin. 역할이 맞지 않을 때 DataGSM 로그아웃을 안내하려면 DataGSM 주소가 필요한데,
// 인가 URL은 서버가 내려주므로 로그인을 시작할 때 꺼내 둔다.
const OAUTH_ORIGIN_KEY = "datagsm_origin";
const CALLBACK_PATH = "/callback";

// role: 역할 제한으로 거부된 계정의 역할(서버가 토큰을 발급한 경우).
// forbidden: 서버가 계정 역할과 도메인이 맞지 않아 403으로 거절했다.
// 어떻게 안내할지는 각 앱이 정한다.
export type DataGsmLoginResult =
  | { ok: true }
  | { ok: false; message: string; role?: UserRole; forbidden?: boolean };

function getRedirectUri(): string {
  return `${window.location.origin}${CALLBACK_PATH}`;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

// 로그인을 시작한 적이 있어야 알 수 있다. 모르면 null.
export function getDataGsmOrigin(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(OAUTH_ORIGIN_KEY);
}

function saveDataGsmOrigin(authorizationUrl: string): void {
  try {
    sessionStorage.setItem(OAUTH_ORIGIN_KEY, new URL(authorizationUrl).origin);
  } catch {
    // origin을 못 구해도 로그인 자체는 진행한다. 안내에서 링크만 빠진다.
  }
}

export async function startDataGsmLogin(): Promise<void> {
  try {
    const { url, state } = await fetchAuthorizationUrl(getRedirectUri());
    sessionStorage.setItem(OAUTH_STATE_KEY, state);
    saveDataGsmOrigin(url);
    window.location.assign(url);
  } catch (error) {
    throw new Error(getErrorMessage(error, "로그인 페이지를 불러오지 못했습니다. 잠시 후 다시 시도해주세요."));
  }
}

export async function completeDataGsmLogin(
  search: string,
  allowedRoles?: readonly UserRole[],
): Promise<DataGsmLoginResult> {
  const params = new URLSearchParams(search);
  const savedState = sessionStorage.getItem(OAUTH_STATE_KEY);
  sessionStorage.removeItem(OAUTH_STATE_KEY);

  if (params.get("error")) {
    return { ok: false, message: "DataGSM 로그인이 취소되었거나 실패했습니다." };
  }

  const state = params.get("state");
  if (!state || !savedState || state !== savedState) {
    return { ok: false, message: "인증 요청을 확인할 수 없습니다. 다시 시도해주세요." };
  }

  const code = params.get("code");
  if (!code) {
    return { ok: false, message: "인증 코드를 받지 못했습니다. 다시 시도해주세요." };
  }

  try {
    const tokens = await signin({ code, state, redirectUri: getRedirectUri() });
    if (allowedRoles && !allowedRoles.includes(tokens.role)) {
      return { ok: false, message: "접근 권한이 없는 계정입니다.", role: tokens.role };
    }
    saveAuthTokens(tokens);
    return { ok: true };
  } catch (error) {
    // 서버는 계정 역할이 도메인과 맞지 않을 때만 signin에 403을 쓴다.
    const forbidden = isAxiosError(error) && error.response?.status === 403;
    return { ok: false, message: getErrorMessage(error, "로그인에 실패했습니다. 잠시 후 다시 시도해주세요."), forbidden };
  }
}

export async function logout(): Promise<void> {
  try {
    await signout();
  } catch {
    // 서버 요청이 실패해도 클라이언트 세션은 반드시 정리한다.
  }
  handleUnauthenticated();
}
