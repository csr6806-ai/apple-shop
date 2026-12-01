import { createHmac } from "crypto";
import { getAdminPassword } from "@/lib/admin-auth";

export function getAdminSessionToken(): string {
  return createHmac("sha256", getAdminPassword())
    .update("apple-shop-admin-v1")
    .digest("hex");
}

export function verifyAdminSessionToken(
  token: string | undefined | null,
): boolean {
  if (!token) return false;
  return token === getAdminSessionToken();
}
