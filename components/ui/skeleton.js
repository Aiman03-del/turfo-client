// ============================================================
// UI primitive: Skeleton (shadcn/ui pattern)
// Pulsing placeholder block shown while data is loading.
// ============================================================
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }) {
  return <div aria-hidden className={cn("animate-pulse rounded-xl bg-white/10", className)} {...props} />;
}

export { Skeleton };
