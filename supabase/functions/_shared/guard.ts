// Shared edge-function guard. Invariants:
// (1) requireUser returns a Supabase user or a 401 Response — never both.
// (2) rateLimit counts rows in usage_log within `windowSec`; over limit → 429.
// (3) CORS is permissive on origin (deployed under a single frontend) but
//     restricts methods/headers to what the app actually sends.
// Deliberately NOT: an allowlist of origins (Lovable preview URLs are dynamic).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export const jsonResp = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

export type Guarded = { userId: string; supabase: ReturnType<typeof createClient> };

export async function requireUser(req: Request): Promise<Guarded | Response> {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return jsonResp({ error: "Unauthorized" }, 401);
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: auth } } },
  );
  const { data, error } = await supabase.auth.getClaims(auth.slice(7));
  if (error || !data?.claims?.sub) return jsonResp({ error: "Unauthorized" }, 401);
  return { userId: data.claims.sub as string, supabase };
}

// Sliding window: count `kind` hits by user in the last `windowSec` seconds.
// If under the limit, records a new hit and returns null; else a 429 Response.
export async function rateLimit(
  g: Guarded, kind: string, limit: number, windowSec: number,
): Promise<Response | null> {
  const since = new Date(Date.now() - windowSec * 1000).toISOString();
  const { count } = await g.supabase
    .from("usage_log")
    .select("*", { count: "exact", head: true })
    .eq("user_id", g.userId).eq("kind", kind).gte("created_at", since);
  if ((count ?? 0) >= limit) return jsonResp({ error: "Rate limit — slow down." }, 429);
  await g.supabase.from("usage_log").insert({ user_id: g.userId, kind });
  return null;
}