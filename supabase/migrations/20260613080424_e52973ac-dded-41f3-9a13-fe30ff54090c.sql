
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS proof_note text;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS is_ai_generated boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  period text NOT NULL CHECK (period IN ('weekly','monthly','yearly')),
  target_count integer NOT NULL DEFAULT 1,
  period_start date NOT NULL,
  period_end date NOT NULL,
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "goals_owner_select" ON public.goals;
DROP POLICY IF EXISTS "goals_owner_insert" ON public.goals;
DROP POLICY IF EXISTS "goals_owner_update" ON public.goals;
DROP POLICY IF EXISTS "goals_owner_delete" ON public.goals;

CREATE POLICY "goals_owner_select" ON public.goals FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "goals_owner_insert" ON public.goals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "goals_owner_update" ON public.goals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "goals_owner_delete" ON public.goals FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS goals_updated_at ON public.goals;
CREATE TRIGGER goals_updated_at BEFORE UPDATE ON public.goals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
