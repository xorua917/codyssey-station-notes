import { createClient } from "@supabase/supabase-js";
import { isPublicConfiguration } from "./publicConfig.js";

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabase = isPublicConfiguration(url, key)
  ? createClient(url, key, { auth: { flowType: "pkce" } })
  : null;
export const guestEnabled = import.meta.env.VITE_ENABLE_GUEST === "true";
export function getClient() {
  if (!supabase)
    throw new Error("저장소 연결 설정이 필요합니다. 운영자에게 알려 주세요.");
  return supabase;
}
