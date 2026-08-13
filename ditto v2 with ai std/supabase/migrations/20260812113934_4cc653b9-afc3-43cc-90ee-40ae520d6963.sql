REVOKE ALL ON FUNCTION public.can_view_project(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owns_project(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_view_project(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owns_project(uuid) TO authenticated;