import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { calcLevel, calcRank, EXP_PER_LEVEL, MAX_LEVEL } from "@/lib/game";

export interface PlayerStats {
  id: string;
  user_id: string;
  level: number;
  current_exp: number;
  total_exp: number;
  current_streak: number;
  longest_streak: number;
  last_task_date: string | null;
  available_talent_points: number;
  total_talent_points: number;
}

export const usePlayerStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(true);

  const expToNextLevel = EXP_PER_LEVEL;
  const maxLevel = MAX_LEVEL;

  // Rank styling table keyed by the canonical rank label from game.ts.
  // Kept local because it's presentation-only.
  const RANK_STYLE: Record<string, { rank: string; class: string; color: string }> = {
    "E-RANK": { rank: "E", class: "rank-e", color: "muted-foreground" },
    "D-RANK": { rank: "D", class: "rank-d", color: "muted-foreground" },
    "C-RANK": { rank: "C", class: "rank-c", color: "accent" },
    "B-RANK": { rank: "B", class: "rank-b", color: "secondary" },
    "A-RANK": { rank: "A", class: "rank-a", color: "primary" },
    "S-RANK": { rank: "S", class: "rank-s", color: "gold" },
  };

  const fetchStats = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("player_stats")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching player stats:", error);
      // If no stats exist, create them
      if (error.code === "PGRST116" || !data) {
        const { data: newStats } = await supabase
          .from("player_stats")
          .insert({ user_id: user.id })
          .select()
          .single();
        
        if (newStats) {
          setStats(newStats);
        }
      }
    } else if (data) {
      setStats(data);
    } else {
      // No stats found, create them
      const { data: newStats } = await supabase
        .from("player_stats")
        .insert({ user_id: user.id })
        .select()
        .single();
      
      if (newStats) {
        setStats(newStats);
      }
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchStats();
  }, [user]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("player_stats_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "player_stats",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.new) {
            setStats(payload.new as PlayerStats);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  // Derive from total_exp — the single source of truth. Stored `level`/
  // `current_exp` are ignored to prevent drift if a trigger lags or a
  // migration replays.
  const totalExp = stats?.total_exp ?? 0;
  const currentLevel = calcLevel(totalExp);
  const currentExp = currentLevel >= maxLevel ? expToNextLevel : totalExp % expToNextLevel;
  const expProgress = (currentExp / expToNextLevel) * 100;
  const rankLabel = calcRank(currentLevel);
  const rankInfo = { ...RANK_STYLE[rankLabel], label: rankLabel };

  return {
    stats,
    loading,
    currentLevel,
    currentExp,
    expProgress,
    expToNextLevel,
    maxLevel,
    rankInfo,
    refetch: fetchStats,
  };
};
