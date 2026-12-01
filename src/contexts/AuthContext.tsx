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
  getLocalProfile,
  getLocalSessionUserId,
  localChangePassword,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from "@/lib/auth-local";
import {
  getAppAuthCallbackUrl,
  OAUTH_PROVIDER_NOTES,
} from "@/lib/auth-oauth";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { UserProfile } from "@/types/auth";

interface AuthContextValue {
  loading: boolean;
  user: User | null;
  profile: UserProfile | null;
  isLoggedIn: boolean;
  isLocalAuth: boolean;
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
  return {
    id: user.id,
    email: user.email ?? data?.email ?? "",
    name: data?.name || meta.name || meta.full_name || "회원",
    phone: data?.phone || meta.phone || "",
    loginId: data?.login_id || meta.login_id || user.email || user.id,
    provider: (data?.provider as UserProfile["provider"]) || "email",
    createdAt: data?.created_at || user.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLocalAuth, setIsLocalAuth] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (isSupabaseConfigured() && user) {
      const next = await fetchSupabaseProfile(user);
      setProfile(next);
      setIsLocalAuth(false);
      return;
    }
    const localId = getLocalSessionUserId();
    if (localId) {
      setProfile(getLocalProfile(localId));
      setIsLocalAuth(true);
      setUser(null);
      return;
    }
    setProfile(null);
    setUser(null);
    setIsLocalAuth(false);
  }, [user]);

  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    async function init() {
      if (isSupabaseConfigured()) {
        const supabase = getSupabase();
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;

        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        if (sessionUser) {
          setProfile(await fetchSupabaseProfile(sessionUser));
          setIsLocalAuth(false);
        } else {
          const localId = getLocalSessionUserId();
          if (localId) {
            setProfile(getLocalProfile(localId));
            setIsLocalAuth(true);
          }
        }

        const { data: sub } = supabase.auth.onAuthStateChange(
          async (_event, session) => {
            const nextUser = session?.user ?? null;
            setUser(nextUser);
            if (nextUser) {
              localSignOut();
              setIsLocalAuth(false);
              setProfile(await fetchSupabaseProfile(nextUser));
            } else if (!getLocalSessionUserId()) {
              setProfile(null);
              setIsLocalAuth(false);
            }
          },
        );
        unsubscribe = () => sub.subscription.unsubscribe();
        setLoading(false);
        return;
      }

      const localId = getLocalSessionUserId();
      if (localId) {
        setProfile(getLocalProfile(localId));
        setIsLocalAuth(true);
      }
      setLoading(false);
    }

    void init();
    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const signIn = useCallback(async (loginId: string, password: string) => {
    if (isSupabaseConfigured()) {
      const emailGuess = loginId.includes("@")
        ? loginId.trim()
        : `${loginId.trim()}@apple-shop.local`;

      const supabase = getSupabase();
      // login_id로 이메일을 조회 시도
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
        // Supabase 실패 시 로컬 계정 fallback
        const local = localSignIn(loginId, password);
        if (local.ok) {
          setProfile(local.profile);
          setUser(null);
          setIsLocalAuth(true);
          return { ok: true };
        }
        return { ok: false, message: error.message || "로그인에 실패했습니다." };
      }
      return { ok: true };
    }

    const local = localSignIn(loginId, password);
    if (!local.ok) return local;
    setProfile(local.profile);
    setIsLocalAuth(true);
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
      if (isSupabaseConfigured()) {
        const supabase = getSupabase();
        const email = input.email.trim().toLowerCase();
        const loginId = input.loginId.trim().toLowerCase();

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
        if (error) return { ok: false, message: error.message };

        if (data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            email,
            login_id: loginId,
            name: input.name.trim(),
            phone: input.phone.trim(),
            provider: "email",
          });
        }
        return { ok: true };
      }

      const local = localSignUp(input);
      if (!local.ok) return local;
      setProfile(local.profile);
      setIsLocalAuth(true);
      return { ok: true };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured()) {
      await getSupabase().auth.signOut();
    }
    localSignOut();
    setUser(null);
    setProfile(null);
    setIsLocalAuth(false);
  }, []);

  const getRedirectTo = () => {
    if (typeof window === "undefined") return undefined;
    return getAppAuthCallbackUrl(window.location.origin);
  };

  const signInWithKakao = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        message:
          "카카오 로그인은 Supabase 연동 후 사용 가능합니다. .env.local 에 프로젝트 키를 설정해 주세요.",
      };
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
        message:
          error.message.includes("provider is not enabled")
            ? "카카오 Provider가 꺼져 있습니다. Supabase → Authentication → Providers에서 Kakao를 활성화하고 Client ID/Secret을 등록해 주세요."
            : error.message,
      };
    }
    return { ok: true };
  }, []);

  const signInWithNaver = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        message:
          "네이버 로그인은 Supabase 연동 후 사용 가능합니다. .env.local 에 프로젝트 키를 설정해 주세요.",
      };
    }
    // 네이버는 내장 Provider가 없어 Custom OAuth(custom:naver)를 사용합니다.
    const { error } = await getSupabase().auth.signInWithOAuth({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      provider: OAUTH_PROVIDER_NOTES.naver.supabaseProvider as any,
      options: { redirectTo: getRedirectTo() },
    });

    if (error) {
      return {
        ok: false,
        message:
          error.message.includes("provider") || error.message.includes("Unsupported")
            ? "네이버 Custom Provider 설정이 필요합니다. Authentication → Custom Providers에서 identifier `naver`를 등록해 주세요."
            : error.message,
      };
    }
    return { ok: true };
  }, []);

  const updateProfile = useCallback(
    async (patch: { name: string; phone: string; email?: string }) => {
      if (isSupabaseConfigured() && user) {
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
      }

      const localId = getLocalSessionUserId();
      if (!localId) return { ok: false, message: "로그인이 필요합니다." };
      const result = localUpdateProfile(localId, patch);
      if (!result.ok) return result;
      setProfile(result.profile);
      return { ok: true };
    },
    [user, profile, refreshProfile],
  );

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string) => {
      if (isSupabaseConfigured() && user?.email) {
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
      }

      const localId = getLocalSessionUserId();
      if (!localId) return { ok: false, message: "로그인이 필요합니다." };
      return localChangePassword(localId, currentPassword, nextPassword);
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      loading,
      user,
      profile,
      isLoggedIn: Boolean(profile),
      isLocalAuth,
      signIn,
      signUp,
      signOut,
      signInWithKakao,
      signInWithNaver,
      updateProfile,
      changePassword,
      refreshProfile,
    }),
    [
      loading,
      user,
      profile,
      isLocalAuth,
      signIn,
      signUp,
      signOut,
      signInWithKakao,
      signInWithNaver,
      updateProfile,
      changePassword,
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
