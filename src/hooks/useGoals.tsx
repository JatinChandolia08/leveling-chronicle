import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";
import { soundManager } from "@/lib/sounds";

export type GoalPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  period: GoalPeriod;
  target_count: number;
  period_start: string; // date
  period_end: string;   // date
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

const titleSchema = z.string().min(2, "Goal needs a title").max(120, "Keep under 120 chars").trim();

function periodBounds(period: GoalPeriod, ref = new Date()): { start: string; end: string } {
  const y = ref.getFullYear();
  const m = ref.getMonth();
  if (period === 'weekly') {
    const day = ref.getDay(); // 0..6 (Sun)
    const monday = new Date(y, m, ref.getDate() - ((day + 6) % 7));
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    return { start: monday.toISOString().slice(0, 10), end: sunday.toISOString().slice(0, 10) };
  }
  if (period === 'monthly') {
    return { start: new Date(y, m, 1).toISOString().slice(0, 10), end: new Date(y, m + 1, 0).toISOString().slice(0, 10) };
  }
  return { start: new Date(y, 0, 1).toISOString().slice(0, 10), end: new Date(y, 11, 31).toISOString().slice(0, 10) };
}

export const useGoals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGoals = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("goals" as any)
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) console.error("goals fetch", error);
    else setGoals((data as unknown as Goal[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchGoals(); }, [user]);

  const addGoal = async (title: string, period: GoalPeriod, targetCount: number) => {
    if (!user) return;
    const v = titleSchema.safeParse(title);
    if (!v.success) { toast({ title: "Invalid goal", description: v.error.errors[0].message, variant: "destructive" }); return; }
    const safeTarget = Math.max(1, Math.min(999, Math.floor(targetCount || 1)));
    const { start, end } = periodBounds(period);
    const optimistic: Goal = {
      id: `tmp-${Date.now()}`, user_id: user.id, title: v.data, period,
      target_count: safeTarget, period_start: start, period_end: end,
      is_completed: false, completed_at: null,
      created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
    };
    setGoals((p) => [optimistic, ...p]);
    const { data, error } = await supabase.from("goals" as any).insert({
      user_id: user.id, title: v.data, period, target_count: safeTarget,
      period_start: start, period_end: end,
    }).select().single();
    if (error) {
      setGoals((p) => p.filter((g) => g.id !== optimistic.id));
      toast({ title: "Failed to add goal", description: error.message, variant: "destructive" });
    } else {
      setGoals((p) => p.map((g) => g.id === optimistic.id ? (data as unknown as Goal) : g));
      soundManager.playClick();
      toast({ title: "🎯 Goal added", description: `${period} target locked in.` });
    }
  };

  const deleteGoal = async (id: string) => {
    const prev = goals;
    setGoals((p) => p.filter((g) => g.id !== id));
    const { error } = await supabase.from("goals" as any).delete().eq("id", id);
    if (error) { setGoals(prev); toast({ title: "Failed to delete", variant: "destructive" }); }
    else soundManager.playClick();
  };

  const toggleGoalComplete = async (id: string, complete: boolean) => {
    setGoals((p) => p.map((g) => g.id === id ? { ...g, is_completed: complete, completed_at: complete ? new Date().toISOString() : null } : g));
    await supabase.from("goals" as any).update({ is_completed: complete, completed_at: complete ? new Date().toISOString() : null }).eq("id", id);
  };

  return { goals, loading, addGoal, deleteGoal, toggleGoalComplete, refetch: fetchGoals };
};

export { periodBounds };