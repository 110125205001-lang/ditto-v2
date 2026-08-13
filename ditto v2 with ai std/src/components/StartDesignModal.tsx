import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ChevronRight, FileCode2, FileText, Github, Globe, Shapes } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const dropTargets = [
  { icon: FileText, title: "Upload DESIGN.md file", hint: "Drag & Drop or Click to Browse" },
  { icon: FileCode2, title: "Upload code, images, fonts", hint: "Drag & Drop or Click to Browse" },
  { icon: Shapes, title: "Upload .fig file", hint: "Drag & Drop or Click to Browse" },
];

export function StartDesignModal({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [designMd, setDesignMd] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [instructions, setInstructions] = useState("");

  const create = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Please sign in first");

      const { data, error } = await supabase
        .from("projects")
        .insert({
          owner_id: userId,
          name: "New project",
          kind: "app",
          design_md: designMd || null,
          github_url: githubUrl || null,
          website_url: websiteUrl || null,
          instructions: instructions || null,
        })
        .select("id")
        .single();
      if (error) throw error;

      await supabase.from("project_layers").insert([
        { project_id: data.id, name: "Header", layer_type: "frame", sort_order: 0 },
        { project_id: data.id, name: "Body Content", layer_type: "group", sort_order: 1 },
        { project_id: data.id, name: "Footer", layer_type: "frame", sort_order: 2 },
      ]);
      return data.id as string;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      onOpenChange(false);
      navigate({ to: "/projects/$projectId", params: { projectId: id } });
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not start project"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card/95 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Start with your design
          </DialogTitle>
          <DialogDescription className="sr-only">
            Provide a design document, files, repository or website to start your project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Paste existing DESIGN.md</Label>
            <Textarea
              value={designMd}
              onChange={(e) => setDesignMd(e.target.value)}
              placeholder="Paste your DESIGN.md content here..."
              className="min-h-32 resize-none bg-surface"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Drag and drop files</Label>
            <div className="grid grid-cols-3 gap-3">
              {dropTargets.map(({ icon: Icon, title, hint }) => (
                <label
                  key={title}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-surface/60 p-4 text-center transition-colors hover:border-primary/60 hover:bg-accent/40"
                >
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      e.target.files?.[0] && toast.success(`${e.target.files[0].name} attached`)
                    }
                  />
                  <Icon className="size-7 text-primary" />
                  <span className="text-xs font-semibold leading-tight">{title}</span>
                  <span className="text-[10px] leading-tight text-muted-foreground">{hint}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Public GitHub repository</Label>
            <div className="relative">
              <Github className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="bg-surface pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Add website</Label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="bg-surface pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Additional instructions</Label>
            <Textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Any specific instructions, brand guidelines, or notes..."
              className="min-h-28 resize-none bg-surface"
            />
          </div>

          <Button
            className="h-12 w-full bg-brand text-base font-semibold shadow-glow"
            disabled={create.isPending}
            onClick={() => create.mutate()}
          >
            Continue <ChevronRight className="size-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
