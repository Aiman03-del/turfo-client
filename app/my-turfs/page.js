"use client";
// ============================================================
// My turfs: owner turf list (edit, activate, delete)
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import AuthGate from "@/components/auth/AuthGate";
import { TurfVisual } from "@/components/turf/TurfCard";
import { Empty, ErrorState, Fade, Loading, Notice, PageHead } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useConfirm } from "@/components/ui/dialog";

// Owner CRUD list: create / edit (full form) / activate-deactivate / delete.
// Booking approvals live on their own page: /owner-bookings.
function MyTurfs() {
  const [actionError, setActionError] = useState("");
  const queryClient = useQueryClient();
  const { ask, confirmDialog } = useConfirm();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["my-turfs"] });

  const { data: turfs, isPending, isError, error, refetch } = useQuery({
    queryKey: ["my-turfs"],
    queryFn: async () => (await api("/turfs/mine")).turfs,
  });

  const update = useMutation({
    mutationFn: ({ id, body }) => api(`/turfs/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    onSuccess: invalidate,
    onError: (e) => setActionError(e.message),
  });
  const remove = useMutation({
    mutationFn: (id) => api(`/turfs/${id}`, { method: "DELETE" }),
    onSuccess: invalidate,
    onError: (e) => setActionError(e.message),
  });

  return (
    <>
      {confirmDialog}
      <PageHead title="My turfs" subtitle="Your grounds, prices and availability."
                action={
                  <div className="flex gap-2.5">
                    <Button asChild variant="outline"><Link href="/owner-bookings" >
                      <CalendarCheck className="h-4 w-4" /> Bookings
                    </Link></Button>
                    <Button asChild><Link href="/my-turfs/new" ><Plus className="h-4 w-4" /> Add turf</Link></Button>
                  </div>
                } />

      {actionError && <div className="mb-6"><Notice tone="error">{actionError}</Notice></div>}

      {isPending ? <Loading label="Loading your turfs…" />
        : isError ? <ErrorState message={error.message} onRetry={refetch} />
        : turfs.length === 0 ? (
          <Empty title="No turfs yet"
                 text="List your first ground and players near you can start booking it."
                 action={<Button asChild><Link href="/my-turfs/new" ><Plus className="h-4 w-4" /> Add your first turf</Link></Button>} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf, i) => (
              <Fade key={turf._id} delay={Math.min(i, 5) * 0.05}>
                <Card as="article" className="h-full overflow-hidden">
                  <div className="relative">
                    <TurfVisual turf={turf} />
                    <Badge className={`absolute left-4 top-4 ${ turf.isActive ? "bg-lime-glow text-pitch-950" : "bg-red-500/25 text-red-100"}`}>
                      {turf.isActive ? "Live" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="p-5">
                    <h3 className="truncate text-lg font-bold">{turf.name}</h3>
                    <p className="muted mt-1 flex items-center gap-1.5 text-sm">
                      <MapPin className="h-4 w-4 text-lime-glow" /> {turf.location} · {turf.sport === "both" ? "Football & cricket" : turf.sport[0].toUpperCase() + turf.sport.slice(1)}
                    </p>
                    <p className="mt-3">
                      <span className="text-xl font-extrabold">{money(turf.pricePerHour)}</span>
                      <span className="muted text-sm"> /hour</span>
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button asChild size="sm"><Link href={`/my-turfs/edit?id=${turf._id}`} >
                        <Pencil className="h-4 w-4" /> Edit
                      </Link></Button>
                      <Button variant="outline" size="sm"  disabled={update.isPending}
                              onClick={() => update.mutate({ id: turf._id, body: { isActive: !turf.isActive } })}>
                        {turf.isActive ? "Deactivate" : "Activate"}
                      </Button>
                      <Button variant="danger" size="sm"  disabled={remove.isPending}
                              aria-label={`Delete ${turf.name}`}
                              onClick={() => ask({
                                title: `Delete "${turf.name}"?`,
                                description: "This cannot be undone. Players will no longer see this turf.",
                                confirmLabel: "Delete turf", destructive: true,
                                onConfirm: () => remove.mutate(turf._id),
                              })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </Fade>
            ))}
          </div>
        )}
    </>
  );
}

export default function MyTurfsPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate roles={["owner", "admin"]}><MyTurfs /></AuthGate>
    </div>
  );
}
