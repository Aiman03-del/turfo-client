"use client";
// ============================================================
// My bookings: player history, pay/cancel/delete, Stripe return banner
// ============================================================
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CreditCard, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import AuthGate from "@/components/auth/AuthGate";
import BookingCard from "@/components/booking/BookingCard";
import { Empty, ErrorState, Fade, Loading, Notice, PageHead } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useConfirm } from "@/components/ui/dialog";

// Inline reschedule form (pending, unpaid bookings only). The server
// re-checks overlap and price; this only collects the new slot.
function RescheduleForm({ booking, onDone, onError }) {
  const [date, setDate] = useState(booking.date);
  const [startTime, setStartTime] = useState(booking.startTime);
  const [endTime, setEndTime] = useState(booking.endTime);
  const save = useMutation({
    mutationFn: () => api(`/bookings/${booking._id}`, {
      method: "PUT", body: JSON.stringify({ date, startTime, endTime }),
    }),
    onSuccess: onDone,
    onError: (e) => onError(e.message),
  });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  return (
    <form className="grid w-full gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end"
          onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
      <div>
        <Label htmlFor={`date-${booking._id}`}>New date</Label>
        <Input id={`date-${booking._id}`} type="date" min={today} required
               value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div>
        <Label htmlFor={`start-${booking._id}`}>Start</Label>
        <Input id={`start-${booking._id}`} type="time" required
               value={startTime} onChange={(e) => setStartTime(e.target.value)} />
      </div>
      <div>
        <Label htmlFor={`end-${booking._id}`}>End</Label>
        <Input id={`end-${booking._id}`} type="time" required
               value={endTime} onChange={(e) => setEndTime(e.target.value)} />
      </div>
      <Button size="sm" disabled={save.isPending}>
        {save.isPending ? "Saving…" : "Save new slot"}
      </Button>
    </form>
  );
}

// Player booking history with status + payment status.
// Stripe sends the player back here with ?paid=1 (success) or ?paid=0.
function MyBookings() {
  const searchParams = useSearchParams();
  const paid = searchParams.get("paid");
  const sessionId = searchParams.get("session_id");
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");
  const [reschedulingId, setReschedulingId] = useState(null);
  const { ask, confirmDialog } = useConfirm();
  // Stripe return: "verifying" until the SERVER confirms with Stripe.
  // The ?paid=1 flag alone is never trusted as proof of payment.
  const [confirmState, setConfirmState] = useState(sessionId ? "verifying" : "");
  const confirmStarted = useRef(false);

  useEffect(() => {
    if (!sessionId || confirmStarted.current) return;
    confirmStarted.current = true;
    api("/payments/confirm", { method: "POST", body: JSON.stringify({ sessionId }) })
      .then(() => {
        setConfirmState("verified");
        queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      })
      .catch((e) => setConfirmState(e.message || "Payment could not be verified yet."));
  }, [sessionId, queryClient]);

  const { data: bookings, isPending, isError, error, refetch } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: async () => (await api("/bookings/mine")).bookings,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
  const cancel = useMutation({
    mutationFn: (id) => api(`/bookings/${id}/status`, {
      method: "PUT", body: JSON.stringify({ status: "cancelled" }),
    }),
    onSuccess: invalidate,
    onError: (e) => setActionError(e.message),
  });
  const remove = useMutation({
    mutationFn: (id) => api(`/bookings/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
    onError: (e) => setActionError(e.message),
  });

  return (
    <>
      {confirmDialog}
      <PageHead title="My bookings" subtitle="Your games, payments and their status."
                action={<Button asChild><Link href="/" >Book a turf</Link></Button>} />

      {paid === "1" && confirmState === "verifying" && <div className="mb-6"><Notice>
        Verifying your payment with Stripe…
      </Notice></div>}
      {paid === "1" && confirmState === "verified" && <div className="mb-6"><Notice tone="success">
        Payment verified — thank you! The owner will approve your booking next.
      </Notice></div>}
      {paid === "1" && confirmState && !["verifying", "verified"].includes(confirmState) && (
        <div className="mb-6"><Notice tone="error">
          {confirmState} If you were charged, wait a moment and refresh this page.
        </Notice></div>
      )}
      {paid === "1" && !sessionId && <div className="mb-6"><Notice>
        Payment status is being verified. Refresh this page in a moment to see the latest status.
      </Notice></div>}
      {paid === "0" && <div className="mb-6"><Notice>
        Payment was cancelled. Your booking is saved — you can pay any time below.
      </Notice></div>}
      {actionError && <div className="mb-6"><Notice tone="error">{actionError}</Notice></div>}

      {isPending ? <Loading label="Loading your bookings…" />
        : isError ? <ErrorState message={error.message} onRetry={refetch} />
        : bookings.length === 0 ? (
          <Empty title="No bookings yet"
                 text="When you book a turf, it will show up here with its payment status."
                 action={<Button asChild><Link href="/" >Find a turf</Link></Button>} />
        ) : (
          <div className="grid gap-5">
            {bookings.map((b, i) => (
              <Fade key={b._id} delay={Math.min(i, 5) * 0.05}>
                <BookingCard booking={b}>
                  {b.paymentStatus === "unpaid" && b.status !== "cancelled" && (
                    <Button asChild size="sm"><Link href={`/payment?bookingId=${b._id}`} >
                      <CreditCard className="h-4 w-4" /> Pay now
                    </Link></Button>
                  )}
                  {b.status === "pending" && b.paymentStatus !== "paid" && (
                    <Button variant="outline" size="sm"
                            onClick={() => setReschedulingId(reschedulingId === b._id ? null : b._id)}>
                      <CalendarClock className="h-4 w-4" /> Reschedule
                    </Button>
                  )}
                  {reschedulingId === b._id && (
                    <RescheduleForm booking={b} onError={setActionError}
                      onDone={() => { setReschedulingId(null); setActionError(""); invalidate(); }} />
                  )}
                  {!["cancelled", "completed"].includes(b.status) && (
                    <Button variant="outline" size="sm"  disabled={cancel.isPending}
                            onClick={() => ask({
                              title: "Cancel this booking?",
                              description: "The slot will be released for other players.",
                              confirmLabel: "Cancel booking", destructive: true,
                              onConfirm: () => cancel.mutate(b._id),
                            })}>
                      Cancel booking
                    </Button>
                  )}
                  {b.status === "cancelled" && (
                    <Button variant="danger" size="sm"  disabled={remove.isPending}
                            onClick={() => ask({
                              title: "Delete this booking?",
                              description: "This permanently removes it from your history.",
                              confirmLabel: "Delete", destructive: true,
                              onConfirm: () => remove.mutate(b._id),
                            })}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </Button>
                  )}
                </BookingCard>
              </Fade>
            ))}
          </div>
        )}
    </>
  );
}

export default function MyBookingsPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate>
        <Suspense fallback={<Loading />}><MyBookings /></Suspense>
      </AuthGate>
    </div>
  );
}
