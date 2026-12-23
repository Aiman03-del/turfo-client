// ============================================================
// UI primitive: Textarea (shadcn/ui pattern, Turfo theme)
// Multi-line text field sharing the Input field styling.
// ============================================================
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { fieldClassName } from "./input";

const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(fieldClassName, "min-h-24", className)} {...props} />;
});

export { Textarea };
