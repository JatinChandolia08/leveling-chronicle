
-- 1) Lock down SECURITY DEFINER functions: revoke EXECUTE from PUBLIC/anon/authenticated,
--    then grant back only to roles that actually need to call them.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prosecdef = true
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %I.%I(%s) FROM PUBLIC, anon, authenticated',
                   r.nspname, r.proname, r.args);
  END LOOP;
END $$;

-- Functions client / RLS policies need to call as authenticated:
GRANT EXECUTE ON FUNCTION public.complete_task(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_achievements(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_achievement(uuid, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_level(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_rank(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_talent_points(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_role_from_level(integer) TO authenticated;

-- 2) Public bucket listing: replace broad SELECT policy with owner-only listing.
--    Public URLs still work (they bypass RLS), but clients can no longer enumerate all objects.
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
CREATE POLICY "Users can list their own avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);
