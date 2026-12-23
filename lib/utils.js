// ============================================================
// Utility: cn() — merge Tailwind class names (shadcn/ui pattern)
// clsx joins conditional classes, tailwind-merge resolves conflicts
// so a later class (e.g. "px-4") wins over an earlier one ("px-6").
// ============================================================
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
