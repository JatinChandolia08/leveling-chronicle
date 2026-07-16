// One TanStack Query hook that replaces localStorage as a user-scoped store.
// Invariants: (1) a single (user_id, key) row per feature; (2) legacy
// localStorage is auto-migrated once on first read and then removed.
// Deliberately NOT: enforcing a schema, debouncing writes, or supporting
// cross-user reads (RLS forbids it anyway).

import { useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

type Setter<T> = (updater: T | ((prev: T) => T)) => void;

export function useUserData<T>(key: string, initial: T, legacyKey?: string) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["user_data", user?.id, key] as const;

  const q = useQuery({
    queryKey,
    enabled: !!user,
    queryFn: async (): Promise<T> => {
      const { data, error } = await supabase
        .from("user_data" as any)
        .select("data")
        .eq("user_id", user!.id)
        .eq("key", key)
        .maybeSingle();
      if (error && error.code !== "PGRST116") throw error;
      if (data && (data as any).data != null) return (data as any).data as T;
      // One-shot migration from legacy localStorage key
      if (legacyKey) {
        const raw = typeof window !== "undefined" ? window.localStorage.getItem(legacyKey) : null;
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            await supabase.from("user_data" as any).upsert({ user_id: user!.id, key, data: parsed });
            window.localStorage.removeItem(legacyKey);
            return parsed as T;
          } catch { /* ignore malformed legacy blob */ }
        }
      }
      return initial;
    },
  });

  // Ref mirrors the latest value so functional setters see current state.
  const ref = useRef<T>(initial);
  ref.current = (q.data as T | undefined) ?? initial;

  const set: Setter<T> = useCallback((updater) => {
    if (!user) return;
    const next = typeof updater === "function"
      ? (updater as (p: T) => T)(ref.current)
      : updater;
    ref.current = next;
    qc.setQueryData(queryKey, next);
    void supabase.from("user_data" as any).upsert({ user_id: user.id, key, data: next as any });
  }, [user, key, qc]);

  return [ref.current, set, q.isLoading] as const;
}