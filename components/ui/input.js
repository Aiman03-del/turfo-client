// ============================================================
// UI primitive: Input (shadcn/ui pattern, Turfo theme)
// Works for text/email/password/date/number. The dropdown lives
// in components/ui/select.js (custom Radix menu, same field look).
// ============================================================
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

// ===== Shared field look: input + select stay visually identical =====
const fieldClassName =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-[15px] text-white outline-none transition placeholder:text-white/35 focus:border-lime-glow/70 focus:ring-4 focus:ring-lime-glow/10 disabled:cursor-not-allowed disabled:opacity-50";

const Input = forwardRef(function Input({ className, type = "text", ...props }, ref) {
  return <input ref={ref} type={type} className={cn(fieldClassName, className)} {...props} />;
});

export { Input, fieldClassName };
