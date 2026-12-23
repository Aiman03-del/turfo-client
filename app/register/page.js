"use client";
// ============================================================
// Register page: player/owner signup + Google
// ============================================================
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LoaderCircle } from "lucide-react";
import { api, safeNext, saveAuth } from "@/lib/api";
import GoogleButton from "@/components/auth/GoogleButton";
import { Fade, Loading, Notice } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError, Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["player", "owner"]),
});

// Register as player or owner. Admin accounts are created by seed/admin only.
function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const initialRole = searchParams.get("role") === "owner" ? "owner" : "player";
  const [googleError, setGoogleError] = useState("");
  const {
    register, handleSubmit, setError, watch, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: initialRole } });
  const role = watch("role");

  const submit = async (values) => {
    try {
      const data = await api("/auth/register", { method: "POST", body: JSON.stringify(values) });
      saveAuth(data.token, data.user);
      router.push(safeNext(next));
    } catch (err) { setError("root", { message: err.message }); }
  };

  return (
    <div className="wrap py-14 sm:py-20">
      <Fade className="mx-auto max-w-md">
        <h1 className="text-center text-4xl font-extrabold tracking-tight">
          Join <span className="text-lime-glow">Turfo.</span>
        </h1>
        <p className="muted mt-3 text-center">One account to book turfs — or list your own.</p>

        <Card as="form" onSubmit={handleSubmit(submit)} noValidate className="mt-10 grid gap-5 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
            {[["player", "Player", "Book turfs"], ["owner", "Turf owner", "List turfs"]].map(
              ([value, title, text]) => (
                <button key={value} type="button" role="radio" aria-checked={role === value}
                        onClick={() => setValue("role", value)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          role === value
                            ? "border-lime-glow bg-lime-glow/10"
                            : "border-white/15 hover:border-white/35"}`}>
                  <span className="block font-bold">{title}{role === value ? " ✓" : ""}</span>
                  <span className="muted text-sm">{text}</span>
                </button>
              )
            )}
          </div>
          <div>
            <Label  htmlFor="name">Name</Label>
            <Input id="name" autoComplete="name"  placeholder="Your name"
                   {...register("name")} />
            {errors.name && <FieldError >{errors.name.message}</FieldError>}
          </div>
          <div>
            <Label  htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" 
                   placeholder="you@example.com" {...register("email")} />
            {errors.email && <FieldError >{errors.email.message}</FieldError>}
          </div>
          <div>
            <Label  htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="new-password" 
                   placeholder="At least 6 characters" {...register("password")} />
            {errors.password && <FieldError >{errors.password.message}</FieldError>}
          </div>
          {(errors.root || googleError) && (
            <Notice tone="error">{errors.root?.message || googleError}</Notice>
          )}
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Creating account…</> : "Create account"}
          </Button>
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>
          {role === "player" ? (
            <>
              <p className="muted text-center text-xs">Google sign-up creates a player account.</p>
              <GoogleButton next={next} onError={setGoogleError} />
            </>
          ) : (
            <p className="muted text-center text-xs">Turf owner accounts are created with email and password above.</p>
          )}
        </Card>

        <p className="muted mt-6 text-center text-sm">
          Already have an account?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
                className="font-semibold text-lime-glow hover:underline">
            Sign in
          </Link>
        </p>
      </Fade>
    </div>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<Loading />}><RegisterForm /></Suspense>;
}
