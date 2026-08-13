import { useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function BackButton({
  fallback = "/",
  className,
}: {
  fallback?: string;
  className?: string;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined" && window.history.length > 1) {
          // Use the browser's native history so the button always goes to the
          // actual previous page, even when the user navigated from an external site.
          window.history.back();
          return;
        }

        if (typeof document !== "undefined" && document.referrer) {
          try {
            const referrerUrl = new URL(document.referrer);
            if (referrerUrl.origin === window.location.origin) {
              router.navigate({
                to: referrerUrl.pathname + referrerUrl.search + referrerUrl.hash,
              });
              return;
            }
          } catch {
            // ignore malformed referrer
          }
        }

        router.navigate({ to: fallback });
      }}
      aria-label="Back"
      className={`inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground ${className ?? ""}`}
    >
      <ArrowLeft className="size-5" />
    </button>
  );
}
