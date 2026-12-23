"use client";
// ============================================================
// Edit turf page: owner updates a turf
// ============================================================
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import AuthGate from "@/components/auth/AuthGate";
import TurfForm from "@/components/turf/TurfForm";
import { ErrorState, Fade, Loading, PageHead } from "@/components/ui";
import { Button } from "@/components/ui/button";

// Owner edits a turf (CRUD: update). Loads GET /turfs/:id, saves PUT /turfs/:id.
// Static export (Cloudflare Pages): the turf id arrives as ?id= instead of
// a dynamic /my-turfs/[id]/edit segment.
// The server checks ownership, so editing someone else's turf fails safely.
function EditTurf() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: turf, isPending, isError, error, refetch } = useQuery({
    queryKey: ["turf", id],
    queryFn: async () => (await api(`/turfs/${id}`)).turf,
    enabled: !!id,
  });

  if (!id) return <ErrorState message="No turf was selected." />;
  if (isPending) return <Loading label="Loading turf…" />;
  if (isError) return <ErrorState message={error.message} onRetry={refetch} />;

  return (
    <>
      <PageHead title="Edit turf" subtitle={turf.name}
                action={<Button asChild variant="outline"><Link href="/my-turfs" >Back to my turfs</Link></Button>} />
      <Fade>
        <TurfForm
          key={turf._id}
          submitLabel="Save changes"
          initial={{
            name: turf.name, location: turf.location, pricePerHour: turf.pricePerHour,
            sport: turf.sport, description: turf.description || "",
            imageUrl: turf.imageUrl || "", isActive: turf.isActive !== false,
          }}
          onSubmit={async (values) => {
            await api(`/turfs/${id}`, { method: "PUT", body: JSON.stringify(values) });
            queryClient.invalidateQueries({ queryKey: ["my-turfs"] });
            queryClient.invalidateQueries({ queryKey: ["turf", id] });
            queryClient.invalidateQueries({ queryKey: ["turfs"] });
            router.push("/my-turfs");
          }}
        />
      </Fade>
    </>
  );
}

export default function EditTurfPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate roles={["owner", "admin"]}>
        <Suspense fallback={<Loading />}><EditTurf /></Suspense>
      </AuthGate>
    </div>
  );
}
