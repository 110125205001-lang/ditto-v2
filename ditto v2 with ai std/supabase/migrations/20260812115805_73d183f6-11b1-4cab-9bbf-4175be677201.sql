CREATE TABLE public.project_renders (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  prompt text not null,
  image_path text not null,
  parent_id uuid references public.project_renders(id) on delete set null,
  created_at timestamptz not null default now()
);
CREATE INDEX project_renders_project_idx ON public.project_renders(project_id, created_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_renders TO authenticated;
GRANT ALL ON public.project_renders TO service_role;

ALTER TABLE public.project_renders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "view renders of viewable projects" ON public.project_renders
  FOR SELECT TO authenticated USING (public.can_view_project(project_id));
CREATE POLICY "owners add renders" ON public.project_renders
  FOR INSERT TO authenticated WITH CHECK (public.owns_project(project_id) AND user_id = auth.uid());
CREATE POLICY "owners delete renders" ON public.project_renders
  FOR DELETE TO authenticated USING (public.owns_project(project_id));

CREATE POLICY "users read own renders" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'renders' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "users upload own renders" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'renders' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "users delete own renders" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'renders' AND (storage.foldername(name))[1] = auth.uid()::text);