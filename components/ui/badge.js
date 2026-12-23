// ============================================================
// UI primitive: Badge (shadcn/ui pattern, Turfo theme)
// Small pill label; variants cover status colours used in the app.
// ============================================================
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
  {
    variants: {
      variant: {
        default: "bg-white/10 text-white/80",
        success: "bg-lime-glow/15 text-lime-glow",
        warning: "bg-amber-400/15 text-amber-300",
        danger: "bg-red-400/15 text-red-300",
        muted: "bg-white/10 text-white/70",
        outline: "border border-lime-glow/30 bg-lime-glow/10 text-lime-glow",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
