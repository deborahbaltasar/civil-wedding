import { createClient } from "npm:@supabase/supabase-js@2.112.4"

export function createAdminClient() {
  const url = Deno.env.get("SUPABASE_URL")
  let key =
    Deno.env.get("SUPABASE_SECRET_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")

  if (!key) {
    try {
      const secretKeys = JSON.parse(
        Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}",
      ) as Record<string, string>
      key = secretKeys.default ?? Object.values(secretKeys)[0]
    } catch {
      key = undefined
    }
  }

  if (!url || !key)
    throw new Error("Supabase server credentials are not configured")

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
