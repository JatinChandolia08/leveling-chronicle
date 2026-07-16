// Single source of truth for game math and time boundaries.
// Invariants: all EXP/level/rank/role/streak/period math is derived here.
// Deliberately NOT: performing any DB I/O, tracking state, or wrapping React.
// Mirror of the SQL functions in the Supabase migration (calculate_level etc.).
// Formulas — no branching switches, no lookup tables outside RANKS/ROLES.

export const EXP_PER_LEVEL = 20;
export const MAX_LEVEL = 300;
export const RANK_STEP = 50;

export type TaskCategory = "daily" | "weekly" | "monthly" | "special";
export type Period = "daily" | "weekly" | "monthly";

export const CATEGORY_EXP: Record<TaskCategory, number> = {
  daily: 1, weekly: 3, monthly: 5, special: 5,
};

export const RANKS = ["E-RANK","D-RANK","C-RANK","B-RANK","A-RANK","S-RANK"] as const;
export type Rank = (typeof RANKS)[number];

// Role thresholds — highest matching min wins.
export const ROLE_TIERS = [
  { min: 100, role: "shadow_monarch" },
  { min: 50,  role: "guild_master" },
  { min: 25,  role: "elite_hunter" },
  { min: 1,   role: "hunter" },
] as const;
export type Role = (typeof ROLE_TIERS)[number]["role"];

export const calcLevel = (exp: number): number =>
  Math.min(MAX_LEVEL, Math.max(1, Math.floor(Math.max(0, exp | 0) / EXP_PER_LEVEL) + 1));

export const calcRank = (level: number): Rank =>
  RANKS[Math.min(RANKS.length - 1, Math.floor((Math.max(1, level) - 1) / RANK_STEP))];

export const calcRole = (level: number): Role =>
  ROLE_TIERS.find(t => level >= t.min)!.role;

// EXP progress toward next level: [0, 1). Undefined at MAX_LEVEL — clamp to 1.
export const expProgress = (exp: number): number => {
  const lvl = calcLevel(exp);
  return lvl >= MAX_LEVEL ? 1 : (Math.max(0, exp) % EXP_PER_LEVEL) / EXP_PER_LEVEL;
};

// ---- Time / timezone helpers ----

// Return "YYYY-MM-DD" for the given instant as seen in `tz`.
export const dayKey = (d: Date, tz: string): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

// Pure streak: count consecutive user-tz days ending at `today` for which any
// completion exists. Works across month/year boundaries because we compare
// calendar-day strings, not integer offsets.
export const calcStreak = (isoTimestamps: string[], tz: string, today: Date = new Date()): number => {
  if (!isoTimestamps.length) return 0;
  const days = new Set(isoTimestamps.map(iso => dayKey(new Date(iso), tz)));
  let n = 0;
  const cursor = new Date(today.getTime());
  // Walk backwards by 24h; dayKey re-derives the tz-local date each step so DST is fine.
  while (days.has(dayKey(cursor, tz))) { n++; cursor.setUTCDate(cursor.getUTCDate() - 1); }
  return n;
};

// End-of-period as a UTC instant corresponding to 23:59:59 on the last
// user-tz calendar day of the period. Accurate to within ~1h on DST switch days,
// which is acceptable for reminder deadlines.
export const endOfPeriod = (period: Period, tz: string, now: Date = new Date()): Date => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" })
    .formatToParts(now);
  const y = +parts.find(p => p.type === "year")!.value;
  const m = +parts.find(p => p.type === "month")!.value;
  const d = +parts.find(p => p.type === "day")!.value;
  // Approximate "23:59:59 in tz" as the UTC instant of that wall-clock time.
  // Compute the offset between UTC now and tz now, then apply to end-of-day-UTC.
  const tzMidUtc = Date.UTC(y, m - 1, d, 23, 59, 59);
  const offsetMinutes = tzOffsetMinutes(tz, now);
  const daily = new Date(tzMidUtc - offsetMinutes * 60_000);
  if (period === "daily") return daily;
  if (period === "weekly") {
    // JS: week starts Sunday=0. Push to Sunday end-of-day.
    const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const addDays = (7 - weekday) % 7;
    return new Date(daily.getTime() + addDays * 86_400_000);
  }
  // monthly: last day of month at 23:59:59 tz.
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1, lastDay, 23, 59, 59) - offsetMinutes * 60_000);
};

// Minutes east of UTC for `tz` at instant `d` (e.g. Asia/Kolkata → 330).
export const tzOffsetMinutes = (tz: string, d: Date = new Date()): number => {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const p = Object.fromEntries(dtf.formatToParts(d).filter(x => x.type !== "literal").map(x => [x.type, x.value]));
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return Math.round((asUTC - d.getTime()) / 60_000);
};