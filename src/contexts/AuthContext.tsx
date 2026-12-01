"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import {
  getAppAuthCallbackUrl,
  OAUTH_PROVIDER_NOTES,
} from "@/lib/auth-oauth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { UserProfile } from "@/types/auth";

const DB_REQUIRED =
  "Supabase 연결이 필요합니다. .env.local에 NEXT_PUBLIC_SUPABASE_URL / ANON_KEY를 설정해 주세요.";

interface AuthContextValue {
  loading: boolean;
  user: User | null;
  profile: UserProfile | null;
  isLoggedIn: boolean;
  signIn: (loginId: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  signUp: (input: {
    loginId: string;
    email: string;
    password: string;
    name: string;
    phone: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  signOut: () => Promise<void>;
  signInWithKakao: () => Promise<{ ok: boolean; message?: string }>;
  signInWithNaver: () => Promise<{ ok: boolean; message?: string }>;
  updateProfile: (patch: {
    name: string;
    phone: string;
    email?: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  changePassword: (
    currentPassword: string,
    nextPassword: string,
  ) => Promise<{ ok: boolean; message?: string }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; message?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchSupabaseProfile(user: User): Promise<UserProfile> {
  const supabase = getSupabase();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const meta = user.user_metadata ?? {};
  const rawProvider = String(
    data?.provider || user.app_metadata?.provider || meta.provider || "email",
  );
  const provider = (
    rawProvider.startsWith("custom:")
      ? rawProvider.slice("custom:".length)
      : rawProvider
  ) as UserProfile["provider"];

  return {
    id: user.id,
    email: user.email ?? data?.email ?? "",
    name: data?.name || meta.name || meta.full_name || "회원",
    phone: data?.phone || meta.phone || "",
    loginId: data?.login_id || meta.login_id || user.email || user.id,
    provider,
    createdAt: data?.created_at || user.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!isSupabaseConfigured() || !user) {
      setProfile(null);
      return;
    }
    setProfile(await fetchSupabaseProfile(user));
  }, [user]);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    async function init() {
      if (!isSupabaseConfigured()) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const supabase = getSupabase();
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setProfile(sessionUser ? await fetchSupabaseProfile(sessionUser) : null);

      const { data: sub } = supabase.auth.onAuthStateChange(
        async (_event, session) => {
          const nextUser = session?.user ?? null;
          setUser(nextUser);
          setProfile(nextUser ? await fetchSupabaseProfile(nextUser) : null);
        },
      );
      unsubscribe = () => sub.subscription.unsubscribe();
      setLoading(false);
    }

    void init();
    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const signIn = useCallback(async (loginId: string, password: string) => {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: DB_REQUIRED };
    }

    const emailGuess = loginId.includes("@")
      ? loginId.trim()
      : `${loginId.trim()}@apple-shop.local`;

    const supabase = getSupabase();
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("email")
      .eq("login_id", loginId.trim().toLowerCase())
      .maybeSingle();

    const email = profileRow?.email || emailGuess;
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      const msg = error.message || "";
      if (/invalid login credentials/i.test(msg)) {
        return {
          ok: false,
          message: "아이디 또는 비밀번호가 올바르지 않습니다.",
        };
      }
      if (/email not confirmed/i.test(msg)) {
        return {
          ok: false,
          message: "이메일 인증이 필요합니다. 메일함을 확인해 주세요.",
        };
      }
      return { ok: false, message: msg || "로그인에 실패했습니다." };
    }
    return { ok: true };
  }, []);

  const signUp = useCallback(
    async (input: {
      loginId: string;
      email: string;
      password: string;
      name: string;
      phone: string;
    }) => {
      if (!isSupabaseConfigured()) {
        return { ok: false, message: DB_REQUIRED };
      }

      const supabase = getSupabase();
      const email = input.email.trim().toLowerCase();
      const loginId = input.loginId.trim().toLowerCase();

      const { data: existingId } = await supabase
        .from("profiles")
        .select("id")
        .eq("login_id", loginId)
        .maybeSingle();
      if (existingId) {
        return { ok: false, message: "이미 사용 중인 아이디입니다." };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: {
          data: {
            name: input.name.trim(),
            phone: input.phone.trim(),
            login_id: loginId,
            provider: "email",
          },
        },
      });
      if (error) {
        const msg = error.message || "";
        if (/already registered|already been registered/i.test(msg)) {
          return { ok: false, message: "이미 가입된 이메일입니다. 로그인해 주세요." };
        }
        if (/password/i.test(msg) && /weak|least|characters/i.test(msg)) {
          return { ok: false, message: "비밀번호는 6자 이상으로 입력해 주세요." };
        }
        return { ok: false, message: msg };
      }

      // 프로필은 auth 트리거(handle_new_user)가 생성합니다.
      // 세션이 있는 경우에만 보강 upsert (이메일 확인 대기 등 anon 상태면 스킵)
      const sessionUser = data.session?.user ?? data.user;
      if (data.session && sessionUser) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: sessionUser.id,
          email,
          login_id: loginId,
          name: input.name.trim(),
          phone: input.phone.trim(),
          provider: "email",
        });
        if (profileError) {
          // 트리거로 이미 생성된 경우가 많으므로 권한 오류는 치명으로 보지 않음
          const msg = profileError.message || "";
          if (!/permission denied|row-level security/i.test(msg)) {
            return {
              ok: false,
              message: msg || "회원 프로필 저장에 실패했습니다.",
            };
          }
        }
      }
      return { ok: true };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured()) {
      await getSupabase().auth.signOut();
    }
    setUser(null);
    setProfile(null);
  }, []);

  const getRedirectTo = () => {
    if (typeof window === "undefined") return undefined;
    return getAppAuthCallbackUrl(window.location.origin);
  };

  const signInWithKakao = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: DB_REQUIRED };
    }
    const { error } = await getSupabase().auth.signInWithOAuth({
      provider: OAUTH_PROVIDER_NOTES.kakao.supabaseProvider,
      options: {
        redirectTo: getRedirectTo(),
        queryParams: { prompt: "login" },
      },
    });
    if (error) {
      return {
        ok: false,
        message: error.message.includes("provider is not enabled")
          ? "카카오 Provider가 꺼져 있습니다. Supabase → Authentication → Providers에서 Kakao를 활성화해 주세요."
          : error.message,
      };
    }
    return { ok: true };
  }, []);

  const signInWithNaver = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: DB_REQUIRED };
    }
    const { error } = await getSupabase().auth.signInWithOAuth({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      provider: OAUTH_PROVIDER_NOTES.naver.supabaseProvider as any,
      options: { redirectTo: getRedirectTo() },
    });
    if (error) {
      return {
        ok: false,
        message:
          error.message.includes("provider") ||
          error.message.includes("Unsupported")
            ? "네이버 Custom Provider 설정이 필요합니다."
            : error.message,
      };
    }
    return { ok: true };
  }, []);

  const updateProfile = useCallback(
    async (patch: { name: string; phone: string; email?: string }) => {
      if (!isSupabaseConfigured()) {
        return { ok: false, message: DB_REQUIRED };
      }
      if (!user) return { ok: false, message: "로그인이 필요합니다." };

      const supabase = getSupabase();
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        name: patch.name.trim(),
        phone: patch.phone.trim(),
        email: patch.email?.trim().toLowerCase() || user.email,
        login_id: profile?.loginId,
        provider: profile?.provider || "email",
      });
      if (error) return { ok: false, message: error.message };

      await supabase.auth.updateUser({
        data: {
          name: patch.name.trim(),
          phone: patch.phone.trim(),
        },
      });
      await refreshProfile();
      return { ok: true };
    },
    [user, profile, refreshProfile],
  );

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string) => {
      if (!isSupabaseConfigured()) {
        return { ok: false, message: DB_REQUIRED };
      }
      if (!user?.email) {
        return { ok: false, message: "로그인이 필요합니다." };
      }

      const supabase = getSupabase();
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthError) {
        return { ok: false, message: "현재 비밀번호가 올바르지 않습니다." };
      }
      const { error } = await supabase.auth.updateUser({
        password: nextPassword,
      });
      if (error) return { ok: false, message: error.message };
      return { ok: true };
    },
    [user],
  );

  const resetPassword = useCallback(async (email: string) => {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: DB_REQUIRED };
    }
    const trimmed = email.trim().toLowerCase();
    if (!trimmed.includes("@")) {
      return { ok: false, message: "가입 시 사용한 이메일을 입력해 주세요." };
    }
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/login?reset=1`
        : undefined;
    const { error } = await getSupabase().auth.resetPasswordForEmail(trimmed, {
      redirectTo,
    });
    if (error) return { ok: false, message: error.message };
    return {
      ok: true,
      message: "비밀번호 재설정 메일을 보냈습니다. 메일함을 확인해 주세요.",
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      loading,
      user,
      profile,
      isLoggedIn: Boolean(profile),
      signIn,
      signUp,
      signOut,
      signInWithKakao,
      signInWithNaver,
      updateProfile,
      changePassword,
      resetPassword,
      refreshProfile,
    }),
    [
      loading,
      user,
      profile,
      signIn,
      signUp,
      signOut,
      signInWithKakao,
      signInWithNaver,
      updateProfile,
      changePassword,
      resetPassword,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
