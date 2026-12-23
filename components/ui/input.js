// ============================================================
// UI primitive: Input (shadcn/ui pattern, Turfo theme)
// Works for text/email/password/date/number and, via asChild-like
// class sharing, the same look is reused by Select below.
// ============================================================
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

// ===== Shared field look: input + select stay visually identical =====
const fieldClassName =
  "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-[15px] text-white outline-none transition placeholder:text-white/35 focus:border-lime-glow/70 focus:ring-4 focus:ring-lime-glow/10 disabled:cursor-not-allowed disabled:opacity-50";

const Input = forwardRef(function Input({ className, type = "text", ...props }, ref) {
  return <input ref={ref} type={type} className={cn(fieldClassName, className)} {...props} />;
});

// ===== Select: native <select> with the same field styling =====
const Select = forwardRef(function Select({ className, children, ...props }, ref) {
  return (
    <select ref={ref} className={cn(fieldClassName, "[&_option]:bg-pitch-900", className)} {...props}>
      {children}
    </select>
  );
});

export { Input, Select, fieldClassName };
