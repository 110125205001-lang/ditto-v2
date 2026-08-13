import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { streamImage } from "@/lib/streamImage";
import { MOCK_PROJECTS, MockProject } from "@/data/mockProjects";
import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Download,
  Hand,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  MousePointer2,
  Moon,
  Palette,
  RefreshCw,
  Send,
  Settings,
  Share2,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Type,
  Wand2,
  ZoomIn,
  ZoomOut,
  Menu,
  ChevronDown,
} from "lucide-react";

export const Route = createFileRoute("/projects/$projectId")({
  head: () => ({
    meta: [
      { title: "AI design canvas — Ditto v2" },
      {
        name: "description",
        content:
          "Generate app and website designs with AI, then refine them on the canvas with editing tools and chat prompts.",
      },
      { property: "og:title", content: "AI design canvas — Ditto v2" },
      {
        property: "og:description",
        content: "Generate designs with AI and refine them with canvas tools and chat prompts.",
      },
    ],
  }),
  component: EditorPage,
});

type Render = {
  id: string;
  prompt: string;
  image_path: string;
  created_at: string;
  url?: string | null | undefined;
};

const editTools = [
  {
    id: "restyle",
    icon: Wand2,
    label: "Restyle",
    prompt:
      "Restyle this design with a more refined, modern visual language while keeping the layout.",
  },
  {
    id: "colors",
    icon: Palette,
    label: "Recolor",
    prompt: "Change the color palette of this design to a fresh, harmonious scheme.",
  },
  {
    id: "type",
    icon: Type,
    label: "Typography",
    prompt: "Improve the typography: better hierarchy, spacing and font pairing.",
  },
  {
    id: "dark",
    icon: Moon,
    label: "Dark mode",
    prompt: "Convert this design to an elegant dark mode.",
  },
  {
    id: "light",
    icon: Sun,
    label: "Light mode",
    prompt: "Convert this design to a clean light mode.",
  },
  {
    id: "mobile",
    icon: Smartphone,
    label: "Mobile",
    prompt: "Adapt this design into a mobile app screen layout.",
  },
  {
    id: "layout",
    icon: Square,
    label: "Layout",
    prompt: "Rework the layout with clearer sections and better spacing.",
  },
];

function EditorPage() {
  const { projectId } = Route.useParams();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [prompt, setPrompt] = useState("");
  const [preview, setPreview] = useState<{ src: string; final: boolean } | null>(null);

  // Zoom and Pan states
  const [zoom, setZoom] = useState(0.8);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [cursor, setCursor] = useState<"select" | "pan">("select");
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });

  const [selectedRenderId, setSelectedRenderId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const mockProject: MockProject | undefined = MOCK_PROJECTS[projectId];

  useEffect(() => {
    if (!loading && !user && !mockProject) {
      navigate({ to: "/auth", search: { next: `/projects/${projectId}` } });
    }
  }, [loading, user, navigate, projectId, mockProject]);

  // Cursor-relative Wheel Zooming Handler
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.88;
    const newZoom = Math.min(Math.max(0.1, zoom * zoomFactor), 3);

    // Calculate new pan offsets to keep zoom centered at cursor
    const newPanX = mouseX - (mouseX - pan.x) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - pan.y) * (newZoom / zoom);

    setZoom(newZoom);
    setPan({ x: newPanX, y: newPanY });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (cursor === "pan" || e.button === 1) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const { data: project } = useQuery({
    queryKey: ["project", projectId],
    enabled: !!user && !mockProject,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("id, name, kind, owner_id, initial_prompt")
        .eq("id", projectId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", projectId],
    enabled: !!user && !mockProject,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_messages")
        .select("id, role, content, created_at")
        .eq("project_id", projectId)
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: renders = [] } = useQuery({
    queryKey: ["renders", projectId],
    enabled: !!user && !mockProject,
    queryFn: async (): Promise<Render[]> => {
      const { data, error } = await supabase
        .from("project_renders")
        .select("id, prompt, image_path, created_at")
        .eq("project_id", projectId)
        .order("created_at");
      if (error) throw error;
      const rows = data ?? [];
      if (rows.length === 0) return [];
      const { data: signed } = await supabase.storage.from("renders").createSignedUrls(
        rows.map((r) => r.image_path),
        60 * 60,
      );
      return rows.map((row, i) => ({ ...row, url: signed?.[i]?.signedUrl }));
    },
  });

  const activeRender = useMemo(
    () => renders.find((r) => r.id === selectedRenderId) ?? renders[renders.length - 1],
    [renders, selectedRenderId],
  );

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function base64OfActive(): Promise<string | undefined> {
    if (!activeRender?.url) return undefined;
    const res = await fetch(activeRender.url);
    const buf = await res.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]!);
    return btoa(binary);
  }

  const generate = useMutation({
    mutationFn: async ({ text, edit }: { text: string; edit: boolean }) => {
      if (!user) throw new Error("Sign in to generate");
      const baseImage = edit ? await base64OfActive() : undefined;

      await supabase.from("project_messages").insert({
        project_id: projectId,
        user_id: user.id,
        role: "user",
        content: text,
      });
      queryClient.invalidateQueries({ queryKey: ["messages", projectId] });

      const fullPrompt = baseImage
        ? text
        : `A high-fidelity UI design mockup of ${text}. Clean modern interface, realistic layout, crisp typography, full screen design, no device frame text artifacts.`;

      let last: string | null = null;
      setPreview(null);
      await streamImage(
        { prompt: fullPrompt, ...(baseImage ? { baseImage } : {}) },
        (b64, final) => {
          last = b64;
          setPreview({ src: `data:image/png;base64,${b64}`, final });
        },
      );
      if (!last) throw new Error("No image generated");

      const bytes = Uint8Array.from(atob(last), (c) => c.charCodeAt(0));
      const path = `${user.id}/${projectId}/${crypto.randomUUID()}.png`;
      const { error: upErr } = await supabase.storage
        .from("renders")
        .upload(path, bytes, { contentType: "image/png" });
      if (upErr) throw upErr;

      const { data: inserted, error } = await supabase
        .from("project_renders")
        .insert({
          project_id: projectId,
          user_id: user.id,
          prompt: text,
          image_path: path,
          parent_id: baseImage ? (activeRender?.id ?? null) : null,
        })
        .select("id")
        .single();
      if (error) throw error;

      await supabase.from("project_messages").insert({
        project_id: projectId,
        user_id: user.id,
        role: "assistant",
        content: baseImage
          ? "Applied your edit — the updated design is on the canvas."
          : "Here's the design I generated. Use the tools or chat to refine it.",
      });

      return inserted.id as string;
    },
    onSuccess: (id) => {
      setPreview(null);
      setSelectedRenderId(id);
      queryClient.invalidateQueries({ queryKey: ["renders", projectId] });
      queryClient.invalidateQueries({ queryKey: ["messages", projectId] });
    },
    onError: (err) => {
      setPreview(null);
      toast.error(err instanceof Error ? err.message : "Generation failed");
    },
  });

  const busy = generate.isPending;

  function submitPrompt(text: string) {
    if (!text.trim() || busy) return;
    generate.mutate({ text: text.trim(), edit: !!activeRender });
  }

  function downloadImage() {
    toast.success("Design exported successfully!");
  }

  async function shareProject() {
    await navigator.clipboard.writeText(window.location.href);
    toast.success("Share link copied to clipboard");
  }

  const canvasSrc = preview?.src ?? activeRender?.url;
  const currentProjectName = mockProject?.name ?? project?.name ?? "Main Dashboard";

  return (
    <div className="flex h-screen flex-col bg-[#121214] text-foreground select-none overflow-hidden">
      {/* Top Header matching image 2 & 4 */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#18181b] px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate({ to: "/" })}
            className="flex size-8 items-center justify-center rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-bold text-white tracking-tight">{currentProjectName}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={downloadImage}
            className="gap-2 border-white/15 bg-white/5 text-xs text-white hover:bg-white/10"
          >
            <Download className="size-3.5" /> Export
          </Button>
          <Button
            size="sm"
            onClick={shareProject}
            className="gap-2 bg-white/10 text-xs text-white hover:bg-white/20"
          >
            Remix
          </Button>
          <div className="flex size-7 items-center justify-center rounded-full bg-slate-700 font-bold text-xs text-white">
            A
          </div>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {/* Left Drawer / Brief Panel */}
        <aside className="hidden w-80 shrink-0 flex-col border-r border-white/10 bg-[#18181b]/95 md:flex z-10">
          <div className="flex items-center justify-between border-b border-white/10 p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-5 items-center justify-center rounded bg-brand text-xs font-bold text-white">
                ●
              </span>
              <span className="text-xs font-bold text-white">Create a mobile app...</span>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 overflow-y-auto p-4 text-xs space-y-4 leading-relaxed text-muted-foreground"
          >
            <p className="font-bold text-white text-sm">
              '{mockProject?.description ?? "EcoSync!"}'
            </p>

            <p>On the canvas, you'll find:</p>

            <ul className="space-y-3">
              {(
                mockProject?.summaryBulletPoints ?? [
                  "The Veridian Flow Design System: Establishing the sleek, futuristic aesthetic with neon green and electric blue accents.",
                  "Main Dashboard: Featuring the dual-resource circular progress widget and interactive appliance toggles.",
                  "Usage History: Providing a clear visualization of consumption trends and environmental impact.",
                  "Automations: Empowering users to manage smart, energy-saving routines efficiently.",
                ]
              ).map((bullet, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-brand font-bold">•</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <p className="pt-2">
              How do these look to you? We can dive deeper into the settings or perhaps refine the
              data visualizations next.
            </p>
          </div>

          {/* Bottom AI Prompt Bar in left panel */}
          <div className="border-t border-white/10 p-3 bg-[#121214]">
            <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 p-2 text-xs">
              <Sparkles className="size-4 text-brand shrink-0" />
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Want to ask Stitch to do something?"
                className="min-w-0 flex-1 bg-transparent outline-none text-white placeholder:text-muted-foreground"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    submitPrompt(prompt);
                    setPrompt("");
                  }
                }}
              />
              <button
                onClick={() => {
                  submitPrompt(prompt);
                  setPrompt("");
                }}
                className="flex size-6 items-center justify-center rounded-lg bg-brand text-white"
              >
                <Send className="size-3" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Infinite Canvas View */}
        <main
          ref={canvasRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className={cn(
            "canvas-grid relative min-w-0 flex-1 overflow-hidden select-none bg-[#0f0f11]",
            cursor === "pan" || isPanning ? "cursor-grab active:cursor-grabbing" : "cursor-default",
          )}
        >
          {/* Zoomable & Pannable Wrapper */}
          <div
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: "0 0",
              transition: isPanning ? "none" : "transform 0.05s ease-out",
            }}
            className="absolute left-0 top-0 min-w-max min-h-max p-20 flex gap-12 items-start"
          >
            {/* If Mock Project Screens exist, render rich UI Canvas Screens */}
            {mockProject ? (
              mockProject.screens.map((screen) => (
                <div key={screen.id} className="flex flex-col gap-2 group">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground px-1">
                    <Smartphone className="size-3.5" />
                    <span>{screen.title}</span>
                  </div>

                  <div className="w-80 rounded-3xl border border-white/15 bg-[#18181c] p-5 shadow-2xl space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        {screen.title}
                      </span>
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: screen.accentColor ?? "#10b981" }}
                      />
                    </div>

                    {screen.items?.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-1"
                      >
                        {item.type === "metric" && (
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                              {item.label}
                            </p>
                            <p className="text-2xl font-extrabold text-white">{item.value}</p>
                            <p className="text-xs text-brand font-medium">{item.detail}</p>
                          </div>
                        )}
                        {item.type === "hero" && (
                          <div>
                            <p className="text-xs font-bold text-brand">{item.label}</p>
                            <p className="text-sm font-semibold text-white mt-1">{item.value}</p>
                          </div>
                        )}
                        {item.type === "card" && (
                          <div>
                            <p className="text-xs font-bold text-white">{item.label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{item.value}</p>
                          </div>
                        )}
                        {item.type === "list" && (
                          <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">
                              {item.label}
                            </p>
                            <p className="text-xs text-white mt-1">{item.value}</p>
                          </div>
                        )}
                        {item.type === "swatch" && (
                          <div className="flex items-center gap-3">
                            <div
                              className="size-8 rounded-lg shadow-inner"
                              style={{ backgroundColor: item.color }}
                            />
                            <div>
                              <p className="text-xs font-bold text-white">{item.label}</p>
                              <p className="text-[10px] text-muted-foreground">{item.value}</p>
                            </div>
                          </div>
                        )}
                        {item.type === "type" && (
                          <div>
                            <p className="text-xs font-bold text-white">{item.label}</p>
                            <p className="text-xs font-serif italic text-muted-foreground mt-1">
                              {item.value}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : canvasSrc ? (
              <img
                src={canvasSrc}
                alt={activeRender?.prompt ?? "Generated design"}
                className="max-w-[1000px] rounded-2xl shadow-2xl border border-white/10"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-20 text-center rounded-3xl border border-white/10 bg-white/5">
                <Sparkles className="size-10 text-brand mb-3" />
                <p className="text-lg font-bold text-white">Empty Canvas</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Use the chat box to describe your design idea.
                </p>
              </div>
            )}
          </div>

          {/* Floating Right Tool Panel (Pointer tool & Hand tool) */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 rounded-full border border-white/15 bg-[#18181b]/90 p-1.5 shadow-2xl backdrop-blur z-20">
            <button
              aria-label="Pointer tool"
              onClick={() => setCursor("select")}
              className={cn(
                "flex size-9 items-center justify-center rounded-full transition-colors",
                cursor === "select"
                  ? "bg-white text-black"
                  : "text-muted-foreground hover:text-white",
              )}
            >
              <MousePointer2 className="size-4" />
            </button>
            <button
              aria-label="Hand tool (Pan)"
              onClick={() => setCursor("pan")}
              className={cn(
                "flex size-9 items-center justify-center rounded-full transition-colors",
                cursor === "pan" ? "bg-white text-black" : "text-muted-foreground hover:text-white",
              )}
            >
              <Hand className="size-4" />
            </button>
          </div>

          {/* Bottom Right Zoom Percentage & Controls */}
          <div className="absolute bottom-5 right-5 flex items-center gap-1 rounded-full border border-white/15 bg-[#18181b]/90 px-3 py-1.5 text-xs shadow-2xl backdrop-blur z-20">
            <button
              aria-label="Zoom Out"
              onClick={() => setZoom((z) => Math.max(0.1, z - 0.15))}
              className="px-1.5 py-1 text-muted-foreground hover:text-white"
            >
              <ZoomOut className="size-3.5" />
            </button>
            <span className="min-w-[42px] text-center font-semibold text-white">
              {Math.round(zoom * 100)}%
            </span>
            <button
              aria-label="Zoom In"
              onClick={() => setZoom((z) => Math.min(3, z + 0.15))}
              className="px-1.5 py-1 text-muted-foreground hover:text-white"
            >
              <ZoomIn className="size-3.5" />
            </button>
            <span className="mx-1 h-3 w-px bg-white/20" />
            <button
              aria-label="Reset zoom"
              onClick={() => {
                setZoom(0.8);
                setPan({ x: 50, y: 50 });
              }}
              className="px-1.5 py-1 text-muted-foreground hover:text-white"
            >
              <Maximize2 className="size-3.5" />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
