
ALTER FUNCTION public.calculate_level(integer) SECURITY INVOKER;
ALTER FUNCTION public.calculate_rank(integer) SECURITY INVOKER;
ALTER FUNCTION public.calculate_talent_points(integer) SECURITY INVOKER;
ALTER FUNCTION public.calculate_role_from_level(integer) SECURITY INVOKER;
GRANT EXECUTE ON FUNCTION public.calculate_level(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_rank(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_talent_points(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.calculate_role_from_level(integer) TO authenticated;
