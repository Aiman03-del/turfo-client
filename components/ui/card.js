// ============================================================
// UI primitive: Card (shadcn/ui pattern, Turfo theme)
// Card + CardHeader / CardTitle / CardDescription / CardContent
// / CardFooter — compose only the pieces a page needs.
// ============================================================
import { forwardRef } from "react";
import { Slot } from "./slot";
import { cn } from "@/lib/utils";

// Card renders a <div> by default; `as` picks another element
// (form/article) and `asChild` styles a child such as <Link>.
const Card = forwardRef(function Card({ className, as: Tag = "div", asChild = false, ...props }, ref) {
  const Comp = asChild ? Slot : Tag;
  return (
    <Comp
      ref={ref}
      className={cn("rounded-3xl border border-white/10 bg-pitch-900", className)}
      {...props}
    />
  );
});

const CardHeader = forwardRef(function CardHeader({ className, ...props }, ref) {
  return <div ref={ref} className={cn("flex flex-col gap-1.5 p-6", className)} {...props} />;
});

const CardTitle = forwardRef(function CardTitle({ className, ...props }, ref) {
  return (
    <h3 ref={ref} className={cn("text-lg font-semibold leading-none tracking-tight", className)} {...props} />
  );
});

const CardDescription = forwardRef(function CardDescription({ className, ...props }, ref) {
  return <p ref={ref} className={cn("text-sm text-white/55", className)} {...props} />;
});

const CardContent = forwardRef(function CardContent({ className, ...props }, ref) {
  return <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />;
});

const CardFooter = forwardRef(function CardFooter({ className, ...props }, ref) {
  return <div ref={ref} className={cn("flex items-center gap-3 p-6 pt-0", className)} {...props} />;
});

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
