import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(rawUrl) &&
    Boolean(rawKey) &&
    rawUrl.startsWith("http") &&
    !rawUrl.includes("YOUR_PROJECT") &&
    !rawKey.includes("YOUR_ANON")
  );
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = isSupabaseConfigured()
      ? rawUrl
      : "https://placeholder.supabase.co";
    const key = isSupabaseConfigured()
      ? rawKey
      : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder";
    client = createClient(url, key);
  }
  return client;
}
