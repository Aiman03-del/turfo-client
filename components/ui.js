"use client";
// ============================================================
// Shared UI: fade animation, headings, loading/empty/error, badges
// ============================================================
import Link from "next/link";
import { motion } from "framer-motion";
import { LoaderCircle, RotateCcw } from "lucide-react";

// Subtle fade/slide only — no heavy animation anywhere.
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

export function Loading({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-white/55" role="status">
      <LoaderCircle className="h-5 w-5 animate-spin text-lime-glow" /> {label}
    </div>
  );
}

export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card animate-pulse overflow-hidden">
          <div className="h-44 bg-white/10" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-2/3 rounded bg-white/10" />
            <div className="h-4 w-1/3 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Empty({ title, text, action }) {
  return (
    <div className="card px-6 py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {text && <p className="mx-auto mt-2 max-w-sm text-white/55">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card px-6 py-16 text-center" role="alert">
      <p className="text-lg font-semibold">Something went wrong</p>
      <p className="mx-auto mt-2 max-w-sm text-white/55">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-outline btn-sm mt-6">
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

const STATUS_STYLES = {
  pending: "bg-amber-400/15 text-amber-300",
  unpaid: "bg-amber-400/15 text-amber-300",
  paid: "bg-lime-glow/15 text-lime-glow",
  approved: "bg-lime-glow/15 text-lime-glow",
  completed: "bg-white/10 text-white/70",
  cancelled: "bg-red-400/15 text-red-300",
  failed: "bg-red-400/15 text-red-300",
};

export function StatusBadge({ value }) {
  return <span className={`badge ${STATUS_STYLES[value] || ""}`}>{value}</span>;
}

export function Notice({ tone = "info", children }) {
  const styles = {
    info: "bg-white/5 text-white/85 border-white/10",
    error: "bg-red-400/10 text-red-200 border-red-400/20",
    success: "bg-lime-glow/10 text-lime-100 border-lime-glow/25",
  };
  return (
    <p role={tone === "error" ? "alert" : "status"}
       className={`rounded-2xl border px-4 py-3 text-sm ${styles[tone]}`}>
      {children}
    </p>
  );
}

export { Link };
