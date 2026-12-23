"use client";
// ============================================================
// UI primitive: Select (shadcn/ui + Radix pattern, Turfo theme)
// Custom dropdown — no native <select>, so the open menu is
// styled like the rest of the site: dark green surface, lime
// check mark, soft shadow, smooth fade/slide animation.
// Usage: <Select value onValueChange options={[{value,label}]} />
// ============================================================
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// ===== Select: trigger + animated dropdown menu =====
export function Select({
  value, onValueChange, options = [], placeholder = "Select…",
  className, disabled, id, ariaLabel, name,
}) {
  return (
    <SelectPrimitive.Root
      value={value} onValueChange={onValueChange}
      disabled={disabled} name={name}
    >
      <SelectPrimitive.Trigger
        id={id} aria-label={ariaLabel}
        className={cn(
          "group flex w-full items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-left text-[15px] text-white outline-none transition",
          "hover:border-white/30 focus:border-lime-glow/70 focus:ring-4 focus:ring-lime-glow/10",
          "data-[state=open]:border-lime-glow/70 data-[state=open]:ring-4 data-[state=open]:ring-lime-glow/10",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="h-4 w-4 shrink-0 text-white/50 transition-transform duration-200 group-data-[state=open]:rotate-180 group-data-[state=open]:text-lime-glow" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper" sideOffset={6}
          className="z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-white/12 bg-pitch-900 p-1.5 shadow-2xl shadow-black/60 data-[state=open]:animate-[dropdown-in_.18s_ease-out]"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value} value={option.value}
                className="relative flex cursor-pointer select-none items-center rounded-xl py-2.5 pl-4 pr-10 text-[15px] text-white/85 outline-none transition data-[highlighted]:bg-white/8 data-[highlighted]:text-white data-[state=checked]:font-semibold data-[state=checked]:text-lime-glow"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-3.5">
                  <Check className="h-4 w-4 text-lime-glow" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
