"use client";
// ============================================================
// Auth gate: private-route guard with ?next= redirect + role check
// ============================================================
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api, clearAuth, getSavedUser, getToken, saveAuth } from "@/lib/api";
import { ErrorState, Loading } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Private-route guard: logged-out visitors go to /login?next=<this page>
// and return here after login. The query string rides along so pages like
// /payment?bookingId=… and /my-turfs/edit?id=… return to the same record.
// Wrong role sees a clear message instead.
export default function AuthGate({ roles, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(undefined); // undefined = checking
  const [sessionError, setSessionError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const saved = getSavedUser();
    if (!saved || !getToken()) {
      router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
      return;
    }
    // Re-verify with the server so expired/blocked sessions and role
    // changes apply here too, not only on the dashboard.
    let cancelled = false;
    api("/auth/me")
      .then(({ user: fresh }) => {
        if (cancelled) return;
        saveAuth(getToken(), fresh);
        setUser(fresh);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          clearAuth();
          router.replace(`/login?next=${encodeURIComponent(pathname + window.location.search)}`);
        } else {
          setSessionError(err.message); // e.g. server waking up: offer retry
        }
      });
    return () => { cancelled = true; };
  }, [pathname, router, attempt]);

  if (sessionError) {
    return <ErrorState message={sessionError}
      onRetry={() => { setSessionError(""); setAttempt((a) => a + 1); }} />;
  }
  if (user === undefined) return <Loading label="Checking your session…" />;
  if (roles && !roles.includes(user.role)) {
    return (
      <Card className="mx-auto max-w-md px-6 py-14 text-center">
        <p className="text-lg font-semibold">This page isn’t available for your account</p>
        <p className="muted mt-2">You are signed in as {user.role === "owner" ? "a turf owner" : `a ${user.role}`}.</p>
        <Button asChild className="mt-6"><Link href="/dashboard" >Go to my dashboard</Link></Button>
      </Card>
    );
  }
  return typeof children === "function" ? children(user) : children;
}
