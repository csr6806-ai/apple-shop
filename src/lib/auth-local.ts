import type { UserProfile } from "@/types/auth";

const USERS_KEY = "apple-shop-local-users";
const SESSION_KEY = "apple-shop-local-session";

interface LocalUserRecord extends UserProfile {
  password: string;
}

function readUsers(): LocalUserRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: LocalUserRecord[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getLocalSessionUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setLocalSession(userId: string | null) {
  if (userId) localStorage.setItem(SESSION_KEY, userId);
  else localStorage.removeItem(SESSION_KEY);
}

export function findLocalUserByLoginId(loginId: string) {
  const id = loginId.trim().toLowerCase();
  return readUsers().find(
    (u) => u.loginId.toLowerCase() === id || u.email.toLowerCase() === id,
  );
}

export function getLocalProfile(userId: string): UserProfile | null {
  const user = readUsers().find((u) => u.id === userId);
  if (!user) return null;
  const { password: _password, ...profile } = user;
  return profile;
}

export function localSignUp(input: {
  loginId: string;
  email: string;
  password: string;
  name: string;
  phone: string;
}): { ok: true; profile: UserProfile } | { ok: false; message: string } {
  const loginId = input.loginId.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();
  if (!loginId || !email || !input.password || !input.name.trim()) {
    return { ok: false, message: "필수 정보를 모두 입력해 주세요." };
  }
  if (input.password.length < 6) {
    return { ok: false, message: "비밀번호는 6자 이상이어야 합니다." };
  }
  const users = readUsers();
  if (users.some((u) => u.loginId === loginId || u.email === email)) {
    return { ok: false, message: "이미 사용 중인 아이디 또는 이메일입니다." };
  }

  const record: LocalUserRecord = {
    id: `local-${Date.now()}`,
    loginId,
    email,
    password: input.password,
    name: input.name.trim(),
    phone: input.phone.trim(),
    provider: "local",
    createdAt: new Date().toISOString(),
  };
  writeUsers([...users, record]);
  setLocalSession(record.id);
  const { password: _p, ...profile } = record;
  return { ok: true, profile };
}

export function localSignIn(
  loginId: string,
  password: string,
): { ok: true; profile: UserProfile } | { ok: false; message: string } {
  const user = findLocalUserByLoginId(loginId);
  if (!user || user.password !== password) {
    return { ok: false, message: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }
  setLocalSession(user.id);
  const { password: _p, ...profile } = user;
  return { ok: true, profile };
}

export function localSignOut() {
  setLocalSession(null);
}

export function localUpdateProfile(
  userId: string,
  patch: Partial<Pick<UserProfile, "name" | "phone" | "email">>,
): { ok: true; profile: UserProfile } | { ok: false; message: string } {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, message: "회원 정보를 찾을 수 없습니다." };

  const nextEmail = patch.email?.trim().toLowerCase();
  if (
    nextEmail &&
    users.some((u, i) => i !== idx && u.email.toLowerCase() === nextEmail)
  ) {
    return { ok: false, message: "이미 사용 중인 이메일입니다." };
  }

  users[idx] = {
    ...users[idx],
    name: patch.name?.trim() || users[idx].name,
    phone: patch.phone?.trim() ?? users[idx].phone,
    email: nextEmail || users[idx].email,
  };
  writeUsers(users);
  const { password: _p, ...profile } = users[idx];
  return { ok: true, profile };
}

export function localChangePassword(
  userId: string,
  currentPassword: string,
  nextPassword: string,
): { ok: true } | { ok: false; message: string } {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx < 0) return { ok: false, message: "회원 정보를 찾을 수 없습니다." };
  if (users[idx].password !== currentPassword) {
    return { ok: false, message: "현재 비밀번호가 올바르지 않습니다." };
  }
  if (nextPassword.length < 6) {
    return { ok: false, message: "새 비밀번호는 6자 이상이어야 합니다." };
  }
  users[idx].password = nextPassword;
  writeUsers(users);
  return { ok: true };
}

export function getLocalOrders(userId: string) {
  try {
    const raw = localStorage.getItem("apple-shop-local-orders");
    const all = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
    return all.filter((o) => o.user_id === userId);
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: Record<string, unknown>) {
  const raw = localStorage.getItem("apple-shop-local-orders");
  const all = raw ? (JSON.parse(raw) as Array<Record<string, unknown>>) : [];
  all.unshift(order);
  localStorage.setItem("apple-shop-local-orders", JSON.stringify(all));
}
