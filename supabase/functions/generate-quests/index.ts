import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, jsonResp, requireUser, rateLimit } from "../_shared/guard.ts";

const EXP_BY_PERIOD: Record<string, number> = { daily: 1, weekly: 3, monthly: 5 };
const COUNT_BY_PERIOD: Record<string, number> = { daily: 5, weekly: 4, monthly: 3 };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const g = await requireUser(req);
    if (g instanceof Response) return g;
    const rl = await rateLimit(g, "generate-quests", 20, 3600);
    if (rl) return rl;

    const { period = "daily", context = "" } = await req.json();
    if (!["daily", "weekly", "monthly"].includes(period)) {
      return jsonResp({ error: "Invalid period" }, 400);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const count = COUNT_BY_PERIOD[period];
    const expReward = EXP_BY_PERIOD[period];

    const sys = `You are a Guild Quest Master for a Solo-Leveling style self-improvement RPG. Generate ${count} short, concrete, actionable ${period} quests for a hunter that improve real life (study, fitness, mindfulness, social, finance, learning). Each quest title must be 4-10 words, action-led, measurable (include a number when possible), and doable within one ${period === "daily" ? "day" : period === "weekly" ? "week" : "month"}. Avoid vague verbs like "improve" or "be better".

Return ONLY a JSON array of strings (quest titles). No prose, no markdown fences.`;

    const userMsg = context
      ? `Hunter context: ${context}. Generate ${count} ${period} quests.`
      : `Generate ${count} fresh ${period} quests for a young hunter.`;

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: userMsg },
        ],
      }),
    });

    if (!r.ok) {
      if (r.status === 429) return jsonResp({ error: "Too many requests, try again soon." }, 429);
      if (r.status === 402) return jsonResp({ error: "AI credits exhausted." }, 402);
      const t = await r.text();
      console.error("AI gateway", r.status, t);
      throw new Error("AI gateway error");
    }

    const data = await r.json();
    let content: string = data.choices?.[0]?.message?.content ?? "[]";
    content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

    let titles: string[] = [];
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        titles = parsed.filter((x) => typeof x === "string" && x.trim().length > 0).map((x) => x.trim().slice(0, 200));
      }
    } catch {
      titles = content.split(/\n+/).map((l) => l.replace(/^[-*\d.)\s]+/, "").trim()).filter((l) => l.length > 0).slice(0, count);
    }

    const quests = titles.slice(0, count).map((title) => ({ title, exp_reward: expReward }));

    return jsonResp({ quests, period });
  } catch (e) {
    console.error("generate-quests error", e);
    return jsonResp({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});