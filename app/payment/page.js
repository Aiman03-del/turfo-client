"use client";
// ============================================================
// Payment page: booking summary -> Stripe/demo checkout
// ============================================================
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Check, Clock, CreditCard, LoaderCircle, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import { money, prettyDate, prettyTime } from "@/lib/format";
import AuthGate from "@/components/auth/AuthGate";
import { Empty, ErrorState, Fade, Loading, Notice, StatusBadge } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Payment step of the booking flow: booking summary -> pay.
// Static export (Cloudflare Pages): the booking id arrives as ?bookingId=
// instead of a dynamic /payment/[bookingId] segment.
// POST /payments/checkout returns { url } for Stripe Checkout (we redirect),
// or { mock: true } in demo mode when Stripe keys are not configured.
function Payment() {
  const bookingId = useSearchParams().get("bookingId");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [paidDemo, setPaidDemo] = useState(false);

  // Fetch this booking directly. (Previously this searched the cached
  // ["my-bookings"] list, which could be stale right after booking and
  // wrongly showed "Booking not found" until a reload.)
  const { data: booking, isPending, isError, error, refetch } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: async () => (await api(`/bookings/${bookingId}`)).booking,
    enabled: !!bookingId,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const pay = useMutation({
    mutationFn: () => api("/payments/checkout", {
      method: "POST", body: JSON.stringify({ bookingId }),
    }),
    onSuccess: (data) => {
      if (data.url) { window.location.href = data.url; return; } // Stripe Checkout
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["booking", bookingId] });
      setPaidDemo(true); // demo/mock payment succeeded
    },
  });

  if (!bookingId) {
    return (
      <Empty title="Booking not found"
             text="No booking was selected."
             action={<Button asChild><Link href="/my-bookings" >My bookings</Link></Button>} />
    );
  }
  if (isPending) return <Loading label="Loading your booking…" />;
  if (isError) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!booking) {
    return (
      <Empty title="Booking not found"
             text="This booking does not exist, or it belongs to another account."
             action={<Button asChild><Link href="/my-bookings" >My bookings</Link></Button>} />
    );
  }

  const alreadyPaid = booking.paymentStatus === "paid" || paidDemo;

  return (
    <Fade className="mx-auto max-w-lg">
      <ol className="mb-10 flex items-center justify-center gap-2 text-sm" aria-label="Booking progress">
        {["Book", "Pay", "Play"].map((step, i) => (
          <li key={step} className="flex items-center gap-2">
            <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
              i === 0 || (i === 1 && alreadyPaid)
                ? "bg-lime-glow text-pitch-950"
                : i === 1 ? "border border-lime-glow text-lime-glow" : "border border-white/20 text-white/50"}`}>
              {(i === 0 || (i === 1 && alreadyPaid)) ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={i === 1 ? "font-semibold" : "muted"}>{step}</span>
            {i < 2 && <span className="mx-1 h-px w-8 bg-white/15" />}
          </li>
        ))}
      </ol>

      <h1 className="text-center text-4xl font-extrabold tracking-tight">
        {alreadyPaid ? <>You&apos;re <span className="text-lime-glow">booked!</span></> : "Complete payment"}
      </h1>
      <p className="muted mt-3 text-center">
        {alreadyPaid
          ? "Payment received. The turf owner will approve your booking next."
          : "One last step to lock your slot."}
      </p>

      <Card className="mt-10 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold">{booking.turf?.name || "Turf"}</h2>
          <StatusBadge value={booking.status} />
        </div>
        <dl className="muted mt-5 space-y-2.5 text-[15px]">
          {booking.turf?.location && (
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-lime-glow" /> {booking.turf.location}
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <CalendarDays className="h-4 w-4 text-lime-glow" /> {prettyDate(booking.date)}
          </div>
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-lime-glow" />
            {prettyTime(booking.startTime)} – {prettyTime(booking.endTime)}
          </div>
        </dl>
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
          <span className="muted">Total</span>
          <span className="text-2xl font-extrabold">{money(booking.totalPrice)}</span>
        </div>

        {pay.isError && <div className="mt-5"><Notice tone="error">{pay.error.message}</Notice></div>}
        {paidDemo && (
          <div className="mt-5">
            <Notice tone="success">Demo payment successful (Stripe is not configured on the server yet).</Notice>
          </div>
        )}

        {booking.status === "cancelled" ? (
          <div className="mt-6"><Notice tone="error">This booking was cancelled, so it cannot be paid.</Notice></div>
        ) : alreadyPaid ? (
          <Button asChild className="mt-6 w-full py-4"><Link href="/my-bookings" >View my bookings</Link></Button>
        ) : (
          <>
            <Button onClick={() => pay.mutate()} disabled={pay.isPending} className="mt-6 w-full py-4 text-base">
              {pay.isPending
                ? <><LoaderCircle className="h-5 w-5 animate-spin" /> Processing…</>
                : <><CreditCard className="h-5 w-5" /> Pay {money(booking.totalPrice)}</>}
            </Button>
            <p className="muted mt-4 text-center text-xs">
              Secure payment via Stripe Checkout when configured;
              otherwise this runs as a demo payment. Test card: 4242 4242 4242 4242.
            </p>
            <button onClick={() => router.push("/my-bookings")}
                    className="muted mt-3 w-full text-center text-sm hover:text-lime-glow">
              Pay later from My Bookings
            </button>
          </>
        )}
      </Card>
    </Fade>
  );
}

export default function PaymentPage() {
  return (
    <div className="wrap py-14 sm:py-20">
      <AuthGate roles={["player", "admin"]}>
        <Suspense fallback={<Loading />}><Payment /></Suspense>
      </AuthGate>
    </div>
  );
}
