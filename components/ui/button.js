"use client";
// ============================================================
// UI primitive: Button (shadcn/ui pattern, Turfo theme)
// Variants via class-variance-authority. Use asChild to render
// the same styles on a Next.js <Link> instead of a <button>.
// ============================================================
import { forwardRef } from "react";
import { Slot } from "./slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

// ===== Button variants: default / outline / danger / ghost, sizes =====
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-glow disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-lime-glow text-pitch-950 hover:brightness-110",
        outline:
          "border border-white/25 bg-transparent font-semibold text-white hover:border-lime-glow hover:text-lime-glow",
        danger:
          "border border-red-400/40 bg-transparent font-semibold text-red-300 hover:border-red-400 hover:text-red-200",
        ghost: "font-semibold text-white/80 hover:bg-white/5 hover:text-white",
      },
      size: {
        default: "px-6 py-3",
        sm: "min-h-11 px-4 py-2.5 text-[13px]",
        lg: "px-8 py-4 text-base",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

const Button = forwardRef(function Button(
  { className, variant, size, asChild = false, ...props },
  ref
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
});

export { Button, buttonVariants };
