"use client";
// ============================================================
// Add turf page: owner creates a turf
// ============================================================
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import AuthGate from "@/components/auth/AuthGate";
import TurfForm from "@/components/turf/TurfForm";
import { Fade, PageHead } from "@/components/ui";

// Owner creates a turf (CRUD: create). POST /turfs
function NewTurf() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return (
    <>
      <PageHead title="Add a turf" subtitle="Players will see it on the home page right away." />
      <Fade>
        <TurfForm
          submitLabel="Create turf"
          onSubmit={async (values) => {
            await api("/turfs", { method: "POST", body: JSON.stringify(values) });
            queryClient.invalidateQueries({ queryKey: ["my-turfs"] });
            queryClient.invalidateQueries({ queryKey: ["turfs"] });
            router.push("/my-turfs");
          }}
        />
      </Fade>
    </>
  );
}

export default function NewTurfPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate roles={["owner", "admin"]}><NewTurf /></AuthGate>
    </div>
  );
}
