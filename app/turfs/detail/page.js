"use client";
// ============================================================
// Turf details: info + sticky booking box (date/time/duration)
// ============================================================
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, LoaderCircle, MapPin, ShieldCheck, User } from "lucide-react";
import { api, getSavedUser } from "@/lib/api";
import { money, prettyDate, prettyTime } from "@/lib/format";
import { TurfVisual } from "@/components/turf/TurfCard";
import { ErrorState, Fade, Loading, Notice } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

const localISODate = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const START_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
const DURATIONS = [1, 1.5, 2, 3];

// Turf details + sticky booking box (date chips, time chips, duration).
// Static export (Cloudflare Pages): the turf id arrives as ?id= instead of
// a dynamic /turfs/[id] segment. Booking needs a player/admin login;
// logged-out users go to /login?next=/turfs/detail?id=<id> and come
// straight back. On success we go to the payment page for the new booking.
function TurfDetails() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() + i); return d;
    }),
    []
  );
  const [date, setDate] = useState(() => localISODate(new Date()));
  const [startHour, setStartHour] = useState(18);
  const [duration, setDuration] = useState(1);
  const [user, setUser] = useState(null);
  const [localError, setLocalError] = useState("");
  useEffect(() => { setUser(getSavedUser()); }, []);

  const { data: turf, isPending, isError, error, refetch } = useQuery({
    queryKey: ["turf", id],
    queryFn: async () => (await api(`/turfs/${id}`)).turf,
    enabled: !!id,
  });

  const book = useMutation({
    mutationFn: () => {
      const startTime = `${String(startHour).padStart(2, "0")}:00`;
      const endMinutes = startHour * 60 + duration * 60;
      const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`;
      return api("/bookings", {
        method: "POST",
        body: JSON.stringify({ turfId: id, date, startTime, endTime }),
      });
    },
    onSuccess: (data) => router.push(`/payment?bookingId=${data.booking._id}`),
  });

  if (!id) {
    return (
      <div className="wrap py-16">
        <ErrorState message="No turf was selected." />
        <p className="mt-6 text-center"><Button asChild variant="outline"><Link href="/" >Back to turfs</Link></Button></p>
      </div>
    );
  }
  if (isPending) return <div className="wrap py-10"><Loading label="Loading turf…" /></div>;
  if (isError) {
    return (
      <div className="wrap py-16">
        <ErrorState message={error.status === 404 ? "This turf was not found." : error.message}
                    onRetry={error.status === 404 ? undefined : refetch} />
        <p className="mt-6 text-center"><Button asChild variant="outline"><Link href="/" >Back to turfs</Link></Button></p>
      </div>
    );
  }

  const total = Math.round(turf.pricePerHour * duration);
  const chip = (active) =>
    `min-h-11 cursor-pointer touch-manipulation rounded-xl border px-3 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
      active
        ? "border-lime-glow bg-lime-glow font-bold text-pitch-950"
        : "border-white/15 text-white/80 hover:border-lime-glow/60 hover:text-white"}`;

  const isPastSlot = (d, h) => {
    const now = new Date();
    return d === localISODate(now) && h <= now.getHours();
  };
  const onBook = () => {
    setLocalError("");
    if (isPastSlot(date, startHour)) {
      setLocalError("That time has already passed today. Please pick a later time or another date.");
      return;
    }
    if (!getSavedUser()) { router.push(`/login?next=${encodeURIComponent(`/turfs/detail?id=${id}`)}`); return; }
    book.mutate();
  };

  return (
    <div className="wrap py-10 sm:py-14">
      <Link href="/" className="muted inline-flex items-center gap-1.5 text-sm hover:text-lime-glow">
        <ArrowLeft className="h-4 w-4" /> All turfs
      </Link>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[1fr_380px]">
        <Fade>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10">
            <TurfVisual turf={turf} className="h-72 sm:h-96" />
            <Badge className="absolute left-5 top-5 bg-pitch-950/70 text-lime-glow">
              {turf.sport === "both" ? "Football & cricket" : turf.sport}
            </Badge>
          </div>

          <h1 className="mt-8 text-4xl font-extrabold tracking-tight">{turf.name}</h1>
          <p className="muted mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-lime-glow" /> {turf.location}
            </span>
            {turf.owner?.name && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-4 w-4 text-lime-glow" /> Listed by {turf.owner.name}
              </span>
            )}
          </p>
          {turf.description && (
            <>
              <h2 className="mt-10 text-xl font-bold">About this turf</h2>
              <p className="muted mt-3 max-w-2xl leading-relaxed">{turf.description}</p>
            </>
          )}
        </Fade>

                {/* ===== Booking Box Section: sticky date/time/duration picker ===== */}
      {/* Sticky booking box */}
        <div className="relative z-10 lg:sticky lg:top-24">
          <Card className="p-6 sm:p-7">
            <p>
              <span className="text-3xl font-extrabold">{money(turf.pricePerHour)}</span>
              <span className="muted"> /hour</span>
            </p>

            <Label className="mt-7">Select date</Label>
            <div className="grid grid-cols-7 gap-1.5">
              {days.map((d) => {
                const value = localISODate(d);
                return (
                  <button key={value} type="button" onClick={() => { setDate(value); setLocalError(""); }}
                          aria-pressed={date === value} className={`${chip(date === value)} !px-1 text-center`}>
                    <span className="block text-[11px] uppercase">
                      {d.toLocaleDateString("en-GB", { weekday: "short" })}
                    </span>
                    <span className="block text-base font-bold">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
            <Input type="date" value={date} min={localISODate(new Date())}
                   onChange={(e) => { if (e.target.value) { setDate(e.target.value); setLocalError(""); } }}
                   className="mt-3" aria-label="Pick another date" />

            <Label className="mt-6">Start time</Label>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4">
              {START_HOURS.map((h) => (
                <button key={h} type="button" disabled={isPastSlot(date, h)}
                        onClick={() => { setStartHour(h); setLocalError(""); }}
                        aria-pressed={startHour === h} className={chip(startHour === h)}>
                  {prettyTime(`${String(h).padStart(2, "0")}:00`).replace(":00", "")}
                </button>
              ))}
            </div>

            <Label className="mt-6">Duration</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {DURATIONS.map((d) => (
                <button key={d} type="button" onClick={() => { setDuration(d); setLocalError(""); }}
                        aria-pressed={duration === d} className={chip(duration === d)}>
                  {d} hr
                </button>
              ))}
            </div>

            <div className="mt-7 space-y-2 border-t border-white/10 pt-5 text-sm">
              <p className="muted flex justify-between">
                <span>{money(turf.pricePerHour)} × {duration} hour{duration > 1 ? "s" : ""}</span>
                <span className="text-white">{money(total)}</span>
              </p>
              <p className="flex justify-between text-base font-bold">
                <span>Total</span><span>{money(total)}</span>
              </p>
            </div>

            <p className="muted mt-4 text-sm" aria-live="polite">
              Selected: {prettyDate(date)} at {prettyTime(`${String(startHour).padStart(2, "0")}:00`)} for {duration} hour{duration > 1 ? "s" : ""}
            </p>
            {localError && <div className="mt-4"><Notice tone="error">{localError}</Notice></div>}
            {book.isError && <div className="mt-4"><Notice tone="error">{book.error.message}</Notice></div>}
            {user?.role === "owner" && (
              <div className="mt-4">
                <Notice>Owner accounts cannot book turfs. Sign in as a player to book.</Notice>
              </div>
            )}

            <Button type="button" onClick={onBook} disabled={book.isPending || user?.role === "owner"}
                    className="mt-6 w-full py-4 text-base">
              {book.isPending
                ? <><LoaderCircle className="h-5 w-5 animate-spin" /> Booking…</>
                : <>{user?.role === "owner" ? "Owner accounts can’t book" : user ? "Continue to payment" : "Sign in to book"} <ArrowRight className="h-5 w-5" /></>}
            </Button>
            <p className="muted mt-4 flex items-center justify-center gap-1.5 text-center text-xs">
              <ShieldCheck className="h-4 w-4 text-lime-glow" />
              Your slot is reserved once booking and payment are complete.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

// useSearchParams needs a Suspense boundary for static export.
export default function TurfDetailsPage() {
  return (
    <Suspense fallback={<div className="wrap py-10"><Loading label="Loading turf…" /></div>}>
      <TurfDetails />
    </Suspense>
  );
}
