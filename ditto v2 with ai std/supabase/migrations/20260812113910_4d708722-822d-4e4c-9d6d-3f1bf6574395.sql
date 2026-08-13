CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'New project',
  kind TEXT NOT NULL DEFAULT 'app',
  icon TEXT NOT NULL DEFAULT 'folder',
  initial_prompt TEXT,
  design_md TEXT,
  github_url TEXT,
  website_url TEXT,
  instructions TEXT,
  is_example BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.project_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects ON DELETE CASCADE,
  shared_with UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, shared_with)
);
GRANT SELECT, INSERT, DELETE ON public.project_shares TO authenticated;
GRANT ALL ON public.project_shares TO service_role;
ALTER TABLE public.project_shares ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_view_project(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects p WHERE p.id = _project_id AND p.owner_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.project_shares s WHERE s.project_id = _project_id AND s.shared_with = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.owns_project(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.projects p WHERE p.id = _project_id AND p.owner_id = auth.uid());
$$;

CREATE POLICY "projects_select" ON public.projects FOR SELECT TO authenticated USING (owner_id = auth.uid() OR public.can_view_project(id));
CREATE POLICY "projects_insert_own" ON public.projects FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "projects_update_own" ON public.projects FOR UPDATE TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
CREATE POLICY "projects_delete_own" ON public.projects FOR DELETE TO authenticated USING (owner_id = auth.uid());

CREATE POLICY "shares_select" ON public.project_shares FOR SELECT TO authenticated USING (shared_with = auth.uid() OR public.owns_project(project_id));
CREATE POLICY "shares_insert_owner" ON public.project_shares FOR INSERT TO authenticated WITH CHECK (public.owns_project(project_id));
CREATE POLICY "shares_delete_owner" ON public.project_shares FOR DELETE TO authenticated USING (public.owns_project(project_id));

CREATE TABLE public.project_layers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects ON DELETE CASCADE,
  parent_id UUID REFERENCES public.project_layers ON DELETE CASCADE,
  name TEXT NOT NULL,
  layer_type TEXT NOT NULL DEFAULT 'frame',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_layers TO authenticated;
GRANT ALL ON public.project_layers TO service_role;
ALTER TABLE public.project_layers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "layers_select" ON public.project_layers FOR SELECT TO authenticated USING (public.can_view_project(project_id));
CREATE POLICY "layers_write" ON public.project_layers FOR INSERT TO authenticated WITH CHECK (public.owns_project(project_id));
CREATE POLICY "layers_update" ON public.project_layers FOR UPDATE TO authenticated USING (public.owns_project(project_id)) WITH CHECK (public.owns_project(project_id));
CREATE POLICY "layers_delete" ON public.project_layers FOR DELETE TO authenticated USING (public.owns_project(project_id));

CREATE TABLE public.project_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'user',
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.project_messages TO authenticated;
GRANT ALL ON public.project_messages TO service_role;
ALTER TABLE public.project_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_select" ON public.project_messages FOR SELECT TO authenticated USING (public.can_view_project(project_id));
CREATE POLICY "messages_insert" ON public.project_messages FOR INSERT TO authenticated WITH CHECK (public.can_view_project(project_id) AND user_id = auth.uid());
CREATE POLICY "messages_delete" ON public.project_messages FOR DELETE TO authenticated USING (public.owns_project(project_id));

CREATE OR REPLACE FUNCTION public.update_updated_at_column() RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)), NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();