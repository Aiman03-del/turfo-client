"use client";
// ============================================================
// Navbar: logo, role-based links, mobile menu, logout
// ============================================================
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, X } from "lucide-react";
import { clearAuth, getSavedUser } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Menu changes by role. Refreshes on login/logout (turfo-auth event)
// and on every route change, so it never shows a stale "Login".
export default function Navbar() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const sync = () => setUser(getSavedUser());
    sync();
    setOpen(false);
    window.addEventListener("turfo-auth", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("turfo-auth", sync);
      window.removeEventListener("storage", sync);
    };
  }, [pathname]);

  const logout = () => { setOpen(false); clearAuth(); router.push("/"); };

  const links = [
    { href: "/", label: "Find Turf" },
    ...(user ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    ...(user?.role === "player" ? [{ href: "/my-bookings", label: "My Bookings" }] : []),
    ...(user?.role === "owner"
      ? [{ href: "/my-turfs", label: "My Turfs" }, { href: "/owner-bookings", label: "Bookings" }]
      : []),
    ...(user?.role === "admin"
      ? [{ href: "/admin", label: "Admin" }, { href: "/owner-bookings", label: "Bookings" }]
      : []),
  ];

  const linkCls = (href) =>
    `inline-flex min-h-11 items-center text-sm font-medium transition hover:text-lime-glow ${
      pathname === href ? "text-lime-glow" : "text-white/75"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-pitch-950">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        {/* Logo: sporty TURFO wordmark (grass T + ball), transparent */}
        <Link href="/" aria-label="Turfo home" className="flex min-h-11 shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="Turfo" className="h-10 w-auto sm:h-11" />
        </Link>

        <nav className="hidden items-center md:flex md:gap-5 lg:gap-7" aria-label="Main">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)}>{l.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <span className="hidden text-sm text-white/60 lg:inline">
                {user.name} <Badge className="ml-1">{user.role}</Badge>
              </span>
              <Button variant="outline" size="sm" onClick={logout} >
                <LogOut className="h-4 w-4" /> Log out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="inline-flex min-h-11 items-center text-sm font-medium text-white/80 hover:text-lime-glow">Sign in</Link>
              <Button asChild size="sm"><Link href="/register" >Get started</Link></Button>
            </>
          )}
        </div>

        <button className="-mr-2 grid h-11 w-11 place-items-center md:hidden" onClick={() => setOpen(!open)}
                aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 md:hidden" aria-label="Mobile"
          >
            <div className="wrap flex flex-col gap-1 py-4">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-3 py-2.5 text-white/85 hover:bg-white/5">
                  {l.label}
                </Link>
              ))}
              {user ? (
                <button onClick={logout} className="rounded-xl px-3 py-2.5 text-left text-white/85 hover:bg-white/5">
                  Log out ({user.name} · {user.role})
                </button>
              ) : (
                <>
                  <Link href="/login" className="rounded-xl px-3 py-2.5 text-white/85 hover:bg-white/5">Sign in</Link>
                  <Button asChild className="mt-2"><Link href="/register" >Get started</Link></Button>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
