export const ADMIN_SESSION_KEY = "apple-shop-admin-auth";
export const ADMIN_COOKIE_NAME = "apple-shop-admin-session";
export const DEFAULT_ADMIN_PASSWORD = "appleadmin123";

/** 서버/클라이언트 공통: 설정된 관리자 비밀번호 (공백 제거, 미설정 시 기본값) */
export function getAdminPassword(): string {
  const fromEnv = (
    process.env.ADMIN_PASSWORD ||
    process.env.NEXT_PUBLIC_ADMIN_PASSWORD ||
    ""
  ).trim();

  return fromEnv || DEFAULT_ADMIN_PASSWORD;
}

export function verifyAdminPassword(input: string): boolean {
  return input.trim() === getAdminPassword();
}
