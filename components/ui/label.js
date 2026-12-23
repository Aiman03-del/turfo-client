// ============================================================
// UI primitive: Label + FieldError (shadcn/ui pattern)
// Label sits above a field; FieldError shows validation text.
// ============================================================
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

const Label = forwardRef(function Label({ className, ...props }, ref) {
  return (
    <label ref={ref} className={cn("mb-1.5 block text-sm font-medium text-white/80", className)} {...props} />
  );
});

function FieldError({ className, children, ...props }) {
  if (!children) return null;
  return (
    <p role="alert" className={cn("mt-1.5 text-sm text-red-300", className)} {...props}>
      {children}
    </p>
  );
}

export { Label, FieldError };
