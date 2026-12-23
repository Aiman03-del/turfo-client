"use client";
// ============================================================
// Dashboard: role stats (player/owner/admin) + shortcuts
// ============================================================
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, Banknote, CalendarCheck, Goal, LayoutDashboard,
  Plus, ShieldCheck, Ticket, Users, Wallet,
} from "lucide-react";
import { api, clearAuth, saveAuth, getToken } from "@/lib/api";
import { money } from "@/lib/format";
import AuthGate from "@/components/auth/AuthGate";
import { ErrorState, Fade, Loading } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// One dashboard route, clean stat cards + shortcuts per role.
// Stats are real DB numbers: /dashboard/stats (player/owner),
// /admin/stats (admin). /auth/me re-checks the session and role.
// ===== Stat definitions per role (label, icon, format) =====
      const STAT_DEFS = {
  player: [
    ["totalBookings", "Total bookings", Ticket, (v) => v],
    ["upcoming", "Upcoming games", CalendarCheck, (v) => v],
    ["totalSpent", "Total spent", Wallet, money],
  ],
  owner: [
    ["myTurfs", "My turfs", Goal, (v) => v],
    ["totalBookings", "Total bookings", Ticket, (v) => v],
    ["pendingApprovals", "Awaiting approval", CalendarCheck, (v) => v],
    ["earnings", "Earnings", Banknote, money],
  ],
  admin: [
    ["users", "Users", Users, (v) => v],
    ["turfs", "Turfs", Goal, (v) => v],
    ["bookings", "Bookings", Ticket, (v) => v],
    ["revenue", "Revenue", Banknote, money],
  ],
};

const SHORTCUTS = {
  player: [
    ["/", "Find a turf", "Browse and book your next game."],
    ["/my-bookings", "My bookings", "History, payments and status."],
  ],
  owner: [
    ["/owner-bookings", "Booking requests", "Approve paid bookings."],
    ["/my-turfs", "My turfs", "Edit prices, details and availability."],
    ["/my-turfs/new", "Add a turf", "List a new ground in minutes."],
  ],
  admin: [
    ["/admin", "Users & payments", "Roles, blocking and all payments."],
    ["/owner-bookings", "All bookings", "Approve or cancel any booking."],
    ["/my-turfs", "All turfs", "Manage every listed turf."],
  ],
};

function Dashboard({ user }) {
  const router = useRouter();

  // Verify the token still works and refresh role/name from the server.
  const me = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api("/auth/me")).user,
    retry: false,
  });
  useEffect(() => {
    if (me.data) saveAuth(getToken(), me.data);
    if (me.error?.status === 401 || me.error?.status === 403) {
      clearAuth();
      router.replace("/login?next=/dashboard");
    }
  }, [me.data, me.error, router]);

  const stats = useQuery({
    queryKey: ["stats", user.role],
    queryFn: async () =>
      (await api(user.role === "admin" ? "/admin/stats" : "/dashboard/stats")).stats,
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = (me.data?.name || user.name || "").split(" ")[0];

  return (
    <>
      <Fade>
        <Badge variant="outline" >
          {user.role} dashboard
        </Badge>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {greeting}, <span className="text-lime-glow">{firstName}.</span>
        </h1>
        <p className="muted mt-3 text-lg">Here&apos;s what&apos;s happening with your bookings and turfs.</p>
      </Fade>

      {stats.isPending ? <Loading label="Loading your stats…" />
        : stats.isError ? (
          <div className="mt-10"><ErrorState message={stats.error.message} onRetry={stats.refetch} /></div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {(STAT_DEFS[user.role] || []).map(([key, label, Icon, format], i) => (
              <Fade key={key} delay={i * 0.06}>
                <Card className="h-full p-4 sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime-glow/15 text-lime-glow">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-2xl font-extrabold sm:mt-5 sm:text-3xl">{format(stats.data?.[key] ?? 0)}</p>
                  <p className="muted mt-1 text-sm">{label}</p>
                </Card>
              </Fade>
            ))}
          </div>
        )}

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(SHORTCUTS[user.role] || []).map(([href, title, text], i) => (
          <Fade key={href} delay={i * 0.06}>
            <Card asChild className="group flex h-full items-center justify-between gap-4 p-6 transition hover:border-lime-glow/50"><Link href={href}
                  >
              <span>
                <span className="block text-lg font-bold">{title}</span>
                <span className="muted mt-1 block text-sm">{text}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-lime-glow transition group-hover:translate-x-1" />
            </Link></Card>
          </Fade>
        ))}
        {user.role === "owner" && (
          <Fade delay={0.18}>
            <Button asChild className="h-full w-full rounded-3xl py-6 text-base"><Link href="/my-turfs/new" >
              <Plus className="h-5 w-5" /> Add new turf
            </Link></Button>
          </Fade>
        )}
        {user.role === "admin" && (
          <Fade delay={0.18}>
            <Card className="flex h-full items-center gap-3 p-6">
              <ShieldCheck className="h-6 w-6 shrink-0 text-lime-glow" />
              <p className="muted text-sm">Role changes and blocking apply immediately — the server re-reads every user.</p>
            </Card>
          </Fade>
        )}
        {user.role === "player" && (
          <Fade delay={0.12}>
            <Card className="flex h-full items-center gap-3 p-6">
              <LayoutDashboard className="h-6 w-6 shrink-0 text-lime-glow" />
              <p className="muted text-sm">Paid bookings wait for owner approval, then you&apos;re all set to play.</p>
            </Card>
          </Fade>
        )}
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate>{(user) => <Dashboard user={user} />}</AuthGate>
    </div>
  );
}
