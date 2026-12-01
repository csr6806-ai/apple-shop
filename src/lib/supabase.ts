import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function readSupabaseEnv() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = readSupabaseEnv();
  return (
    Boolean(url) &&
    Boolean(key) &&
    url.startsWith("http") &&
    !url.includes("YOUR_PROJECT") &&
    !key.includes("YOUR_ANON")
  );
}

let client: SupabaseClient | null = null;
let clientKey = "";

export function getSupabase(): SupabaseClient {
  const { url, key } = readSupabaseEnv();
  const configured = isSupabaseConfigured();
  const nextUrl = configured ? url : "https://placeholder.supabase.co";
  const nextKey = configured
    ? key
    : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder";
  const fingerprint = `${nextUrl}::${nextKey}`;

  if (!client || clientKey !== fingerprint) {
    client = createClient(nextUrl, nextKey);
    clientKey = fingerprint;
  }
  return client;
}
