"use client";
// ============================================================
// Owner bookings: approve / complete / cancel requests
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { api } from "@/lib/api";
import AuthGate from "@/components/auth/AuthGate";
import BookingCard from "@/components/booking/BookingCard";
import { Empty, ErrorState, Fade, Loading, Notice, PageHead } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/dialog";

const FILTERS = [
  ["all", "All"],
  ["paid", "Needs approval"],
  ["approved", "Approved"],
  ["completed", "Completed"],
  ["cancelled", "Cancelled"],
];

// Owner approvals: paid bookings wait here for Approve -> Complete
// (or Cancel). Status flow: pending -> paid -> approved -> completed.
function OwnerBookings() {
  const [filter, setFilter] = useState("all");
  const [actionError, setActionError] = useState("");
  const queryClient = useQueryClient();
  const { ask, confirmDialog } = useConfirm();

  const { data: bookings, isPending, isError, error, refetch } = useQuery({
    queryKey: ["owner-bookings"],
    queryFn: async () => (await api("/bookings/owner")).bookings,
  });

  const setStatus = useMutation({
    mutationFn: ({ id, status }) => api(`/bookings/${id}/status`, {
      method: "PUT", body: JSON.stringify({ status }),
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["owner-bookings"] }),
    onError: (e) => setActionError(e.message),
  });

  const visible = bookings?.filter((b) => filter === "all" || b.status === filter) || [];
  const needsApproval = bookings?.filter((b) => b.status === "paid").length || 0;

  return (
    <>
      {confirmDialog}
      <PageHead
        title="Booking requests"
        subtitle={needsApproval
          ? `${needsApproval} paid booking${needsApproval === 1 ? "" : "s"} waiting for your approval.`
          : "Bookings on your turfs, newest first."}
        action={<Button asChild variant="outline"><Link href="/my-turfs" >My turfs</Link></Button>}
      />

      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter bookings">
        {FILTERS.map(([value, label]) => (
          <button key={value} role="tab" aria-selected={filter === value}
                  onClick={() => setFilter(value)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    filter === value
                      ? "border-lime-glow bg-lime-glow font-bold text-pitch-950"
                      : "border-white/15 text-white/75 hover:border-lime-glow/60"}`}>
            {label}{value === "paid" && needsApproval ? ` (${needsApproval})` : ""}
          </button>
        ))}
      </div>

      {actionError && <div className="mb-6"><Notice tone="error">{actionError}</Notice></div>}

      {isPending ? <Loading label="Loading bookings…" />
        : isError ? <ErrorState message={error.message} onRetry={refetch} />
        : visible.length === 0 ? (
          <Empty title={filter === "all" ? "No bookings yet" : "Nothing here"}
                 text={filter === "all"
                   ? "When players book your turfs, their requests will appear here."
                   : "No bookings with this status right now."} />
        ) : (
          <div className="grid gap-5">
            {visible.map((b, i) => (
              <Fade key={b._id} delay={Math.min(i, 5) * 0.05}>
                <BookingCard booking={b} showPlayer>
                  {b.status === "paid" && (
                    <Button size="sm"  disabled={setStatus.isPending}
                            onClick={() => setStatus.mutate({ id: b._id, status: "approved" })}>
                      <Check className="h-4 w-4" /> Approve
                    </Button>
                  )}
                  {b.status === "approved" && (
                    <Button size="sm"  disabled={setStatus.isPending}
                            onClick={() => setStatus.mutate({ id: b._id, status: "completed" })}>
                      <Check className="h-4 w-4" /> Mark completed
                    </Button>
                  )}
                  {["pending", "paid", "approved"].includes(b.status) && (
                    <Button variant="danger" size="sm"  disabled={setStatus.isPending}
                            onClick={() => ask({
                              title: "Cancel this booking?",
                              description: "The player will see this booking as cancelled.",
                              confirmLabel: "Cancel booking", destructive: true,
                              onConfirm: () => setStatus.mutate({ id: b._id, status: "cancelled" }),
                            })}>
                      Cancel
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

export default function OwnerBookingsPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate roles={["owner", "admin"]}><OwnerBookings /></AuthGate>
    </div>
  );
}
