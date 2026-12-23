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
import AuthGate from "@/components/AuthGate";
import { TurfVisual } from "@/components/TurfCard";
import { Empty, ErrorState, Fade, Loading, Notice, PageHead } from "@/components/ui";

// Owner CRUD list: create / edit (full form) / activate-deactivate / delete.
// Booking approvals live on their own page: /owner-bookings.
function MyTurfs() {
  const [actionError, setActionError] = useState("");
  const queryClient = useQueryClient();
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
      <PageHead title="My turfs" subtitle="Your grounds, prices and availability."
                action={
                  <div className="flex gap-2.5">
                    <Link href="/owner-bookings" className="btn-outline">
                      <CalendarCheck className="h-4 w-4" /> Bookings
                    </Link>
                    <Link href="/my-turfs/new" className="btn"><Plus className="h-4 w-4" /> Add turf</Link>
                  </div>
                } />

      {actionError && <div className="mb-6"><Notice tone="error">{actionError}</Notice></div>}

      {isPending ? <Loading label="Loading your turfs…" />
        : isError ? <ErrorState message={error.message} onRetry={refetch} />
        : turfs.length === 0 ? (
          <Empty title="No turfs yet"
                 text="List your first ground and players near you can start booking it."
                 action={<Link href="/my-turfs/new" className="btn"><Plus className="h-4 w-4" /> Add your first turf</Link>} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf, i) => (
              <Fade key={turf._id} delay={Math.min(i, 5) * 0.05}>
                <article className="card h-full overflow-hidden">
                  <div className="relative">
                    <TurfVisual turf={turf} />
                    <span className={`badge absolute left-4 top-4 ${
                      turf.isActive ? "bg-lime-glow text-pitch-950" : "bg-red-500/25 text-red-100"}`}>
                      {turf.isActive ? "Live" : "Inactive"}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="truncate text-lg font-bold">{turf.name}</h3>
                    <p className="muted mt-1 flex items-center gap-1.5 text-sm">
                      <MapPin className="h-4 w-4 text-lime-glow" /> {turf.location} · {turf.sport}
                    </p>
                    <p className="mt-3">
                      <span className="text-xl font-extrabold">{money(turf.pricePerHour)}</span>
                      <span className="muted text-sm"> /hour</span>
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link href={`/my-turfs/edit?id=${turf._id}`} className="btn btn-sm">
                        <Pencil className="h-4 w-4" /> Edit
                      </Link>
                      <button className="btn-outline btn-sm" disabled={update.isPending}
                              onClick={() => update.mutate({ id: turf._id, body: { isActive: !turf.isActive } })}>
                        {turf.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button className="btn-outline btn-danger btn-sm" disabled={remove.isPending}
                              aria-label={`Delete ${turf.name}`}
                              onClick={() => confirm(`Delete "${turf.name}"? This cannot be undone.`) &&
                                remove.mutate(turf._id)}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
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
