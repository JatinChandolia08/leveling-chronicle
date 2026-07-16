import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";
import { soundManager } from "@/lib/sounds";
import { useScreenEffects } from "./useScreenEffects";

const taskTitleSchema = z.string().min(1, "Task title is required").max(200, "Task title must be 200 characters or less").trim();
// Proof floor (3 chars) is enforced by the complete_task RPC; ceiling is UX-only.
const proofNoteSchema = z.string().min(3, "Add at least a few words about what you did").max(280, "Keep proof under 280 chars").trim();

export type TaskCategory = 'daily' | 'weekly' | 'monthly' | 'special';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  exp_reward: number;
  is_special: boolean;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  category: TaskCategory;
  deadline: string | null;
  proof_note?: string | null;
  is_ai_generated?: boolean;
}

const CATEGORY_EXP: Record<TaskCategory, number> = {
  daily: 1,
  weekly: 3,
  monthly: 5,
  special: 5,
};

export const useTasks = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { triggerTaskComplete } = useScreenEffects();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchTasks = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching tasks:", error);
    } else {
      setTasks((data || []) as Task[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("tasks_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setTasks((prev) => [payload.new as Task, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setTasks((prev) =>
              prev.map((t) => (t.id === (payload.new as Task).id ? (payload.new as Task) : t))
            );
          } else if (payload.eventType === "DELETE") {
            setTasks((prev) => prev.filter((t) => t.id !== (payload.old as Task).id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const addTask = async (title: string, category: TaskCategory = 'daily') => {
    if (!user) return;

    // Validate input with zod
    const validationResult = taskTitleSchema.safeParse(title);
    if (!validationResult.success) {
      toast({
        title: "Invalid Quest Title",
        description: validationResult.error.errors[0]?.message || "Please enter a valid title",
        variant: "destructive",
      });
      return;
    }

    const validatedTitle = validationResult.data;
    const expReward = CATEGORY_EXP[category];
    const isSpecial = category === 'special';
    
    // Calculate deadline based on category
    let deadline: string | null = null;
    const now = new Date();
    if (category === 'daily') {
      deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();
    } else if (category === 'weekly') {
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
      endOfWeek.setHours(23, 59, 59);
      deadline = endOfWeek.toISOString();
    } else if (category === 'monthly') {
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      deadline = endOfMonth.toISOString();
    }

    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: validatedTitle,
      exp_reward: expReward,
      is_special: isSpecial,
      category,
      deadline,
    });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive",
      });
    } else {
      soundManager.playClick();
      const categoryLabels: Record<TaskCategory, string> = { daily: '📅 Daily', weekly: '📆 Weekly', monthly: '🗓️ Monthly', special: '⭐ Special' };
      toast({
        title: `${categoryLabels[category]} Quest Created!`,
        description: `+${expReward} EXP on completion`,
      });
    }
  };

  const toggleTask = async (taskId: string, proofNote?: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return false;

    const wasCompleted = task.is_completed;
    const newCompleted = !wasCompleted;

    // Client pre-check for a friendlier error; RPC re-validates authoritatively.
    let validatedProof: string | null = null;
    if (newCompleted) {
      const result = proofNoteSchema.safeParse(proofNote ?? "");
      if (!result.success) {
        toast({ title: "Proof required", description: result.error.errors[0]?.message || "Add a short proof note", variant: "destructive" });
        return false;
      }
      validatedProof = result.data;
    }

    // Optimistic
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, is_completed: newCompleted, proof_note: newCompleted ? validatedProof : null, completed_at: newCompleted ? new Date().toISOString() : null } : t));

    // All completion/EXP mutations go through the cheat-proof RPC.
    const { data, error } = await supabase.rpc("complete_task", { _task_id: taskId, _proof: validatedProof });

    if (error) {
      setTasks((prev) => prev.map((t) => t.id === taskId ? task : t));
      toast({ title: "Error", description: error.message || "Failed to update task", variant: "destructive" });
      return false;
    }
    if (data) setTasks((prev) => prev.map((t) => t.id === taskId ? (data as Task) : t));
    {
      if (newCompleted) {
        soundManager.playTaskComplete();
        triggerTaskComplete();
        toast({
          title: task.category === "special" ? "⭐ Special Quest Complete!" : "✅ Quest Complete!",
          description: `+${task.exp_reward} EXP earned!`,
        });
      } else {
        soundManager.playClick();
        toast({
          title: "↩️ Quest Undone",
          description: `-${task.exp_reward} EXP removed. The journey continues!`,
        });
      }
      return true;
    }
  };

  const deleteTask = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    // Optimistic removal
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    // Un-complete first so the trigger refunds EXP (RPC also allowed here — it flips state).
    if (task.is_completed) {
      const { error: rpcErr } = await supabase.rpc("complete_task", { _task_id: taskId, _proof: null });
      if (rpcErr) console.warn("un-complete before delete:", rpcErr.message);
    }
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      // Rollback
      setTasks((prev) => [task, ...prev]);
      toast({
        title: "Error",
        description: "Failed to delete task",
        variant: "destructive",
      });
    } else {
      soundManager.playClick();
      toast({
        title: "🗑️ Quest Removed",
        description: "The quest has been abandoned.",
      });
    }
  };

  const updateTaskTitle = async (taskId: string, newTitle: string) => {
    const validationResult = taskTitleSchema.safeParse(newTitle);
    if (!validationResult.success) {
      toast({
        title: "Invalid Quest Title",
        description: validationResult.error.errors[0]?.message || "Please enter a valid title",
        variant: "destructive",
      });
      return;
    }
    // Optimistic
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, title: validationResult.data } : t));
    const { error } = await supabase
      .from("tasks")
      .update({ title: validationResult.data })
      .eq("id", taskId);
    if (error) {
      toast({ title: "Error", description: "Failed to update quest", variant: "destructive" });
    } else {
      soundManager.playClick();
      toast({ title: "✏️ Quest Updated" });
    }
  };

  const generateQuests = async (period: 'daily' | 'weekly' | 'monthly') => {
    if (!user || generating) return;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-quests", { body: { period } });
      if (error) throw error;
      const quests: { title: string; exp_reward: number }[] = data?.quests || [];
      if (quests.length === 0) {
        toast({ title: "No quests generated", description: "Try again in a moment.", variant: "destructive" });
        return;
      }
      // Compute deadline
      const now = new Date();
      let deadline: string;
      if (period === 'daily') deadline = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();
      else if (period === 'weekly') { const e = new Date(now); e.setDate(now.getDate() + (7 - now.getDay())); e.setHours(23,59,59); deadline = e.toISOString(); }
      else deadline = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

      const rows = quests.map((q) => ({
        user_id: user.id,
        title: q.title.slice(0, 200),
        exp_reward: q.exp_reward,
        is_special: false,
        category: period,
        deadline,
        is_ai_generated: true,
      }));
      const { error: insErr } = await supabase.from("tasks").insert(rows);
      if (insErr) throw insErr;
      soundManager.playTaskComplete();
      toast({ title: `✨ ${quests.length} ${period} quests summoned!`, description: "Complete them and log your proof." });
    } catch (e: any) {
      console.error("generateQuests", e);
      toast({ title: "Generation failed", description: e?.message || "Try again later", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const completedTasks = tasks.filter((t) => t.is_completed);
  const pendingTasks = tasks.filter((t) => !t.is_completed);
  const specialTasks = tasks.filter((t) => t.is_special);
  const completedSpecialTasks = specialTasks.filter((t) => t.is_completed);
  
  // Category-based filtering
  const dailyTasks = tasks.filter((t) => t.category === 'daily');
  const weeklyTasks = tasks.filter((t) => t.category === 'weekly');
  const specialCategoryTasks = tasks.filter((t) => t.category === 'special');

  return {
    tasks,
    loading,
    generating,
    addTask,
    toggleTask,
    deleteTask,
    updateTaskTitle,
    generateQuests,
    completedTasks,
    pendingTasks,
    specialTasks,
    completedSpecialTasks,
    dailyTasks,
    weeklyTasks,
    specialCategoryTasks,
    refetch: fetchTasks,
  };
};
