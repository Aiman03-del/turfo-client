"use client";
// ============================================================
// Shared UI (built on the ui/ primitives): fade animation,
// page headings, loading / empty / error states, status badge,
// notice banner. Import primitives directly from
// "@/components/ui/button" etc., shared pieces from "@/components/ui".
// ============================================================
import Link from "next/link";
import { motion } from "framer-motion";
import { LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";
import { Badge } from "./badge";
import { Skeleton } from "./skeleton";
import { cn } from "@/lib/utils";

// ===== Animation: subtle fade/slide on scroll into view =====
export function Fade({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

// ===== Page heading: title + subtitle + optional action =====
export function PageHead({ title, subtitle, action }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-white/55">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ===== Loading state: spinner + label =====
export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-white/55" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-lime-glow" /> {label}
    </div>
  );
}

// ===== Loading state: skeleton card grid (listing pages) =====
export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="h-44 rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </Card>
      ))}
    </div>
  );
}

// ===== Empty state: nothing to show yet =====
export function Empty({ title, text, action }) {
  return (
    <Card className="px-6 py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-sm text-white/55">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

// ===== Error state: message + retry button =====
export function ErrorState({ message, onRetry }) {
  return (
    <Card className="px-6 py-16 text-center" role="alert">
      <p className="text-lg font-semibold">Something went wrong</p>
      <p className="mx-auto mt-2 max-w-sm text-white/55">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-6">
          <RotateCcw /> Try again
        </Button>
      )}
    </Card>
  );
}

// ===== Booking/payment status badge =====
const STATUS_VARIANTS = {
  pending: "warning",
  unpaid: "warning",
  paid: "success",
  approved: "success",
  completed: "muted",
  cancelled: "danger",
  failed: "danger",
};

export function StatusBadge({ value }) {
  const key = String(value).replace(/^Payment: /, "");
  return <Badge variant={STATUS_VARIANTS[key] || "default"}>{value}</Badge>;
}

// ===== Notice banner: info / error / success =====
export function Notice({ tone = "info", children }) {
  const styles = {
    info: "bg-white/5 text-white/85 border-white/10",
    error: "bg-red-400/10 text-red-200 border-red-400/20",
    success: "bg-lime-glow/10 text-lime-100 border-lime-glow/25",
  };
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-2xl border px-4 py-3 text-sm", styles[tone])}
    >
      {children}
    </p>
  );
}

export { Link };
