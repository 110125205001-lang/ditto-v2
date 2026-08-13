import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, Users, Smartphone, Monitor, Plus } from "lucide-react";

type ProjectRow = {
  id: string;
  name: string;
  kind: string;
  icon?: string;
  created_at: string;
};

const defaultExamples = [
  {
    id: "example-main-dashboard",
    name: "Main Dashboard",
    date: "Jul 8, 2026",
    shared: true,
    icon: Smartphone,
    color: "#10b981",
  },
  {
    id: "example-home-lookbook",
    name: "Home Lookbook",
    date: "Jul 14, 2026",
    shared: true,
    icon: Monitor,
    color: "#d97706",
  },
  {
    id: "example-vertical-feed",
    name: "Vertical Feed",
    date: "Jul 2, 2026",
    shared: true,
    icon: Smartphone,
    color: "#ec4899",
  },
  {
    id: "example-dashboard",
    name: "Dashboard",
    date: "Jul 10, 2026",
    shared: true,
    icon: Monitor,
    color: "#6366f1",
  },
  {
    id: "example-fleet-admin",
    name: "Fleet Admin Dashboard",
    date: "Jul 21, 2026",
    shared: true,
    icon: Monitor,
    color: "#0284c7",
  },
];

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function ProjectSidebar({ onAddProject }: { onAddProject: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"mine" | "shared">("mine");
  const [search, setSearch] = useState("");

  const { data: projects = [] } = useQuery({
    queryKey: ["projects", tab, user?.id],
    enabled: !!user,
    queryFn: async (): Promise<ProjectRow[]> => {
      if (tab === "mine") {
        const { data, error } = await supabase
          .from("projects")
          .select("id, name, kind, icon, created_at")
          .eq("owner_id", user!.id)
          .order("updated_at", { ascending: false });
        if (error) return [];
        return data ?? [];
      }
      return [];
    },
  });

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const filteredExamples = defaultExamples.filter((e) =>
    e.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <aside className="border-t border-border/60 bg-card/30 px-4 py-5 lg:min-h-[calc(100vh-4rem)] lg:w-72 lg:shrink-0 lg:border-r lg:border-t-0">
      {/* Top pills */}
      <div className="flex rounded-full bg-surface p-1">
        <button
          onClick={() => setTab("mine")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-all",
            tab === "mine"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="text-sm">⚙</span> My Projects
        </button>
        <button
          onClick={() => setTab("shared")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition-all",
            tab === "shared"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Users className="size-3.5" /> Shared with me
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects"
          className="h-9 rounded-full bg-surface/80 pl-9 text-xs"
        />
      </div>

      {/* Recent Section */}
      <div className="mt-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Recent</h3>
        <ul className="mt-2 space-y-1">
          {filteredProjects.map((p) => (
            <li key={p.id}>
              <Link
                to="/projects/$projectId"
                params={{ projectId: p.id }}
                className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent/50"
              >
                <div className="flex size-9 items-center justify-center rounded-lg bg-slate-800 text-white font-bold text-xs">
                  {p.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-foreground">{p.name}</p>
                  <p className="text-[10px] text-muted-foreground">{formatDate(p.created_at)}</p>
                </div>
              </Link>
            </li>
          ))}
          <li key="new-project-default">
            <button
              onClick={onAddProject}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-accent/50"
            >
              <div className="flex size-9 items-center justify-center rounded-lg bg-slate-800 text-muted-foreground">
                <Plus className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-foreground">New Project</p>
                <p className="text-[10px] text-muted-foreground">Aug 12, 2026</p>
              </div>
            </button>
          </li>
        </ul>
      </div>

      {/* Examples Section */}
      <div className="mt-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Examples
        </h3>
        <ul className="mt-2 space-y-1.5">
          {filteredExamples.map((ex) => {
            const Icon = ex.icon;
            return (
              <li key={ex.id}>
                <button
                  onClick={() =>
                    navigate({ to: "/projects/$projectId", params: { projectId: ex.id } })
                  }
                  className="group flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-accent/60"
                >
                  <div
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm transition-transform group-hover:scale-105"
                    style={{ backgroundColor: ex.color }}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground group-hover:text-brand">
                      {ex.name}
                    </p>
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span>{ex.date}</span>
                      {ex.shared && (
                        <span className="flex items-center gap-0.5 text-muted-foreground/80">
                          <Users className="size-2.5" /> Shared
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
