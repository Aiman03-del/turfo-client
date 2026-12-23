"use client";
// ============================================================
// UI primitive: Dialog / Modal (shadcn/ui + Radix pattern)
// Polished modal: dimmed blurred backdrop, centered dark-green
// panel, smooth scale/fade in, close on backdrop click or Esc,
// focus trapped by Radix. ConfirmDialog + useConfirm() replace
// the browser's native confirm() everywhere in the site.
// ============================================================
import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { LoaderCircle, TriangleAlert, X } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

// ===== Dialog building blocks (re-exported Radix parts) =====
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

function DialogContent({ className, children, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-[fade-in_.2s_ease-out]" />
      <DialogPrimitive.Content
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-white/12 bg-pitch-900 p-7 shadow-2xl shadow-black/60 outline-none data-[state=open]:animate-[dialog-in_.22s_ease-out]",
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogTitle({ className, ...props }) {
  return (
    <DialogPrimitive.Title
      className={cn("pr-8 text-xl font-bold tracking-tight", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }) {
  return (
    <DialogPrimitive.Description
      className={cn("mt-2 text-[15px] leading-relaxed text-white/60", className)}
      {...props}
    />
  );
}

// ===== Confirm dialog: title, message, Cancel + confirm action =====
export function ConfirmDialog({
  open, onOpenChange, title, description,
  confirmLabel = "Confirm", cancelLabel = "Cancel",
  destructive = false, pending = false, onConfirm,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {destructive && (
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-red-400/10">
            <TriangleAlert className="h-5 w-5 text-red-300" />
          </div>
        )}
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            onClick={onConfirm} disabled={pending}
            className={destructive ? "bg-red-400 text-pitch-950 hover:brightness-110" : ""}
          >
            {pending && <LoaderCircle className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== useConfirm hook: ask({title, description, ...}) opens modal =====
// const { ask, confirmDialog } = useConfirm();
// ask({ title: "Delete?", destructive: true, onConfirm: () => remove.mutate(id) });
// Render {confirmDialog} once in the page.
export function useConfirm() {
  const [state, setState] = useState(null);
  const ask = (options) => setState(options);
  const confirmDialog = (
    <ConfirmDialog
      open={Boolean(state)}
      onOpenChange={(open) => { if (!open) setState(null); }}
      title={state?.title || ""}
      description={state?.description}
      confirmLabel={state?.confirmLabel}
      destructive={state?.destructive}
      onConfirm={() => { state?.onConfirm?.(); setState(null); }}
    />
  );
  return { ask, confirmDialog };
}

export { Dialog, DialogTrigger, DialogClose, DialogContent, DialogTitle, DialogDescription };
