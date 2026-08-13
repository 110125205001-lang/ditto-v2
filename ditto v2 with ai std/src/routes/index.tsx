import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { ProjectSidebar } from "@/components/ProjectSidebar";
import { StartDesignModal } from "@/components/StartDesignModal";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/BackButton";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Bell, LogOut, Send, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ditto v2 — Design apps and websites with AI" },
      {
        name: "description",
        content:
          "Ditto v2 is an AI design studio: describe an app or website and get an editable canvas with layers, assets and live iteration.",
      },
      { property: "og:title", content: "Ditto v2 — Design apps and websites with AI" },
      {
        property: "og:description",
        content:
          "Describe an app or website and get an editable canvas with layers, assets and live iteration.",
      },
    ],
  }),
  component: Home,
});

const inspirations = [
  {
    id: "inspiration-lumio",
    title: "Lumio Landing Page",
    heading: "Bring every team into focus",
    gradient: "from-amber-900/90 via-stone-900 to-black",
    cardBg: "bg-stone-950/80 border-amber-900/40",
    previewText: "Bring every team into focus",
    tag: "Landing Page",
  },
  {
    id: "inspiration-studio-portfolio",
    title: "Studio Portfolio",
    heading: "Visual identity for Paris fashion house Loewe",
    gradient: "from-emerald-950 via-zinc-950 to-black",
    cardBg: "bg-emerald-950/40 border-emerald-900/40",
    previewText: "Visual identity for Paris fashion house Loewe",
    tag: "High Fashion Portfolio",
  },
  {
    id: "inspiration-h612",
    title: "H612 Landing Page",
    heading: "Master the Art of Minimalist Design in the Modern Era",
    gradient: "from-green-950 via-teal-950 to-black",
    cardBg: "bg-green-950/50 border-green-800/40",
    previewText: "Master the Art of Minimalist Design in the Modern Era",
    tag: "Course & Masterclass",
  },
  {
    id: "inspiration-auralis",
    title: "Auralis Dashboard",
    heading: "Making digital experiences sound human",
    gradient: "from-slate-800 via-slate-900 to-slate-950",
    cardBg: "bg-slate-900/60 border-slate-700/50",
    previewText: "Making digital experiences sound human",
    tag: "AI Audio Studio",
  },
  {
    id: "inspiration-horizon",
    title: "Horizon SaaS",
    heading: "Build with intelligent canvas layers",
    gradient: "from-sky-950 via-slate-900 to-black",
    cardBg: "bg-sky-950/40 border-sky-800/40",
    previewText: "Build with intelligent canvas layers",
    tag: "SaaS Platform",
  },
];

function Home() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [kind, setKind] = useState<"app" | "web">("app");
  const [modalOpen, setModalOpen] = useState(false);

  const generate = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("auth");
      const { data, error } = await supabase
        .from("projects")
        .insert({
          owner_id: user.id,
          name: prompt.trim().slice(0, 60) || "Untitled project",
          kind,
          initial_prompt: prompt.trim(),
        })
        .select("id")
        .single();
      if (error) throw error;

      await supabase.from("project_messages").insert({
        project_id: data.id,
        user_id: user.id,
        role: "user",
        content: prompt.trim(),
      });
      await supabase.from("project_layers").insert([
        { project_id: data.id, name: "Header", layer_type: "frame", sort_order: 0 },
        { project_id: data.id, name: "Body Content", layer_type: "group", sort_order: 1 },
        { project_id: data.id, name: "Footer", layer_type: "frame", sort_order: 2 },
      ]);
      return data.id as string;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate({ to: "/projects/$projectId", params: { projectId: id } });
    },
    onError: (err) => {
      if (err instanceof Error && err.message === "auth") {
        navigate({ to: "/auth", search: { next: "/" } });
        return;
      }
      toast.error("Could not create the project");
    },
  });

  function handleStart() {
    if (!user) {
      navigate({ to: "/auth", search: { next: "/" } });
      return;
    }
    setModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-5 backdrop-blur">
        <BackButton />
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand">
            <Sparkles className="size-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            Ditto <span className="text-brand">v2</span>
          </span>
        </div>
        <nav className="ml-auto flex items-center gap-5 text-sm text-muted-foreground">
          <a
            href="#inspiration"
            className="hidden transition-colors hover:text-foreground sm:block"
          >
            Inspiration
          </a>
          <a
            href="https://docs.lovable.dev"
            target="_blank"
            rel="noreferrer"
            className="hidden transition-colors hover:text-foreground sm:block"
          >
            Docs
          </a>
          <Bell className="size-5" />
          {loading ? null : user ? (
            <button
              onClick={async () => {
                await supabase.auth.signOut();
                toast.success("Signed out");
              }}
              className="flex items-center gap-2 transition-colors hover:text-foreground"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-surface text-xs font-bold text-foreground">
                {(user.email ?? "?").slice(0, 2).toUpperCase()}
              </span>
              <LogOut className="size-4" />
            </button>
          ) : (
            <Button
              size="sm"
              className="bg-brand font-semibold"
              onClick={() => navigate({ to: "/auth" })}
            >
              Sign in
            </Button>
          )}
        </nav>
      </header>

      <div className="lg:flex">
        <ProjectSidebar onAddProject={handleStart} />

        <main className="min-w-0 flex-1">
          <section className="bg-hero px-6 py-16 text-center lg:py-24">
            <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight lg:text-6xl">
              What do you want to design today?
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
              Describe your idea and Ditto turns it into an editable canvas with layers, assets and
              a design brief.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                generate.mutate();
              }}
              className="mx-auto mt-9 flex w-full max-w-2xl items-center gap-3 rounded-2xl border border-primary/50 bg-card/90 px-4 py-3 shadow-glow"
            >
              <div className="flex rounded-lg bg-surface p-1">
                {(["app", "web"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setKind(value)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors",
                      kind === value
                        ? "bg-brand text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A budgeting app with a weekly spending overview…"
                aria-label="Describe your project"
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label="Generate"
                disabled={generate.isPending}
                className="flex size-9 items-center justify-center rounded-lg bg-brand text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <Send className="size-4" />
              </button>
            </form>

            <button
              onClick={handleStart}
              className="mt-4 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              or start with your existing design
            </button>
          </section>

          <section id="inspiration" className="px-6 py-12">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                Need inspiration?
              </h2>
              <div className="flex items-center gap-2">
                <button
                  aria-label="Previous inspiration"
                  onClick={() => {
                    const el = document.getElementById("inspiration-grid");
                    if (el) el.scrollBy({ left: -320, behavior: "smooth" });
                  }}
                  className="flex size-8 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors hover:text-foreground"
                >
                  ◀
                </button>
                <button
                  aria-label="Next inspiration"
                  onClick={() => {
                    const el = document.getElementById("inspiration-grid");
                    if (el) el.scrollBy({ left: 320, behavior: "smooth" });
                  }}
                  className="flex size-8 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors hover:text-foreground"
                >
                  ▶
                </button>
              </div>
            </div>

            <div
              id="inspiration-grid"
              className="mt-6 flex gap-5 overflow-x-auto pb-4 scrollbar-none"
            >
              {inspirations.map((item) => (
                <button
                  key={item.id}
                  onClick={() =>
                    navigate({ to: "/projects/$projectId", params: { projectId: item.id } })
                  }
                  className={cn(
                    "group relative flex h-80 w-72 shrink-0 flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-all hover:-translate-y-1 hover:shadow-2xl",
                    item.cardBg,
                  )}
                >
                  {/* Card Mockup Window Preview */}
                  <div className="relative mt-2 flex h-48 w-full flex-col justify-center rounded-xl bg-black/40 p-4 border border-white/10 shadow-inner">
                    <div className="mx-auto max-w-[200px] rounded-lg border border-white/20 bg-white/10 p-3 backdrop-blur">
                      <p className="text-center font-serif text-sm font-bold text-white leading-tight">
                        {item.previewText}
                      </p>
                      <div className="mt-2 flex justify-center gap-1">
                        <span className="h-1.5 w-6 rounded-full bg-white/40" />
                        <span className="h-1.5 w-3 rounded-full bg-white/20" />
                      </div>
                    </div>
                  </div>

                  {/* Title Label */}
                  <div className="mt-4">
                    <span className="text-sm font-bold text-white group-hover:text-brand">
                      {item.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">{item.tag}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </main>
      </div>

      <StartDesignModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
