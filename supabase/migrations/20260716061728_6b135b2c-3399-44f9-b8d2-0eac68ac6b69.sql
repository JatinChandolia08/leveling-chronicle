-- 1. Timezone on profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS timezone text NOT NULL DEFAULT 'UTC';

-- 2. Collapse is_special into category, then drop the column
UPDATE public.tasks SET category = 'special' WHERE is_special = true AND category <> 'special';
ALTER TABLE public.tasks DROP COLUMN IF EXISTS is_special;

-- 3. Cap level at 300
CREATE OR REPLACE FUNCTION public.calculate_level(total_exp integer)
RETURNS integer
LANGUAGE sql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT LEAST(300, GREATEST(1, (COALESCE(total_exp, 0) / 20) + 1))
$$;

-- 4. Lock down direct writes on sensitive tasks columns.
-- Only title/description editable directly; is_completed/proof_note/exp_reward
-- must go through complete_task RPC.
REVOKE UPDATE ON public.tasks FROM authenticated;
GRANT UPDATE (title, description) ON public.tasks TO authenticated;

-- 5. Atomic, cheat-proof completion. Existing update_player_stats_on_task
-- trigger handles EXP + rank; this RPC handles auth + proof validation.
CREATE OR REPLACE FUNCTION public.complete_task(_task_id uuid, _proof text DEFAULT NULL)
RETURNS public.tasks
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  t public.tasks;
BEGIN
  SELECT * INTO t FROM public.tasks WHERE id = _task_id;
  IF t.user_id IS NULL THEN
    RAISE EXCEPTION 'Task not found';
  END IF;
  IF t.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  IF NOT t.is_completed AND COALESCE(length(btrim(_proof)), 0) < 3 THEN
    RAISE EXCEPTION 'Proof required (min 3 chars)';
  END IF;
  UPDATE public.tasks
     SET is_completed = NOT t.is_completed,
         proof_note   = CASE WHEN NOT t.is_completed THEN btrim(_proof) ELSE NULL END
   WHERE id = _task_id
   RETURNING * INTO t;
  RETURN t;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_task(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_task(uuid, text) TO authenticated;

-- 6. Usage log for edge-function rate limits
CREATE TABLE IF NOT EXISTS public.usage_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS usage_log_user_kind_time_idx
  ON public.usage_log(user_id, kind, created_at DESC);

GRANT SELECT, INSERT ON public.usage_log TO authenticated;
GRANT ALL ON public.usage_log TO service_role;

ALTER TABLE public.usage_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "usage_log_select_own"
  ON public.usage_log FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "usage_log_insert_own"
  ON public.usage_log FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 7. Capture timezone on signup if provided in user metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  counter INTEGER := 0;
  tz TEXT;
BEGIN
  base_username := COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1));
  final_username := base_username;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    counter := counter + 1;
    final_username := base_username || counter::TEXT;
  END LOOP;
  tz := COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC');
  INSERT INTO public.profiles (id, username, rank, timezone)
  VALUES (NEW.id, final_username, 'E-RANK', tz);
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;