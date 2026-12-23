"use client";
// ============================================================
// Login page: email/password + Google, ?next= return, demo accounts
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
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const DEMO = [
  ["Player", "player@turfo.com", "player123"],
  ["Owner", "owner@turfo.com", "owner123"],
  ["Admin", "admin@turfo.com", "admin123"],
];

// After login, return to the page the user originally wanted (?next=),
// otherwise land on their role dashboard.
function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [googleError, setGoogleError] = useState("");
  const [demoRole, setDemoRole] = useState("");
  const {
    register, handleSubmit, setError, setValue, clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const submit = async (values) => {
    try {
      const data = await api("/auth/login", { method: "POST", body: JSON.stringify(values) });
      saveAuth(data.token, data.user);
      router.push(safeNext(next));
    } catch (err) { setError("root", { message: err.message }); }
  };

  return (
    <div className="wrap py-14 sm:py-20">
      <Fade className="mx-auto max-w-md">
        <h1 className="text-center text-4xl font-extrabold tracking-tight">
          Welcome <span className="text-lime-glow">back.</span>
        </h1>
        <p className="muted mt-3 text-center">Sign in to manage your bookings and turfs.</p>

        <Card as="form" onSubmit={handleSubmit(submit)} noValidate className="mt-10 grid gap-5 p-6 sm:p-8">
          <div>
            <Label  htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" 
                   placeholder="you@example.com" {...register("email")} />
            {errors.email && <FieldError >{errors.email.message}</FieldError>}
          </div>
          <div>
            <Label  htmlFor="password">Password</Label>
            <Input id="password" type="password" autoComplete="current-password" 
                   placeholder="••••••••" {...register("password")} />
            {errors.password && <FieldError >{errors.password.message}</FieldError>}
          </div>
          {(errors.root || googleError) && (
            <Notice tone="error">{errors.root?.message || googleError}</Notice>
          )}
          <Button className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Signing in…</> : "Sign in"}
          </Button>
          <div className="flex items-center gap-3 text-xs text-white/40">
            <span className="h-px flex-1 bg-white/10" /> or <span className="h-px flex-1 bg-white/10" />
          </div>
          <GoogleButton next={next} onError={setGoogleError} />
        </Card>

        <p className="muted mt-6 text-center text-sm">
          New to Turfo?{" "}
          <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
                className="font-semibold text-lime-glow hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-5 text-center">
          <p className="text-sm font-semibold">Reviewer demo accounts</p>
          <p className="muted mt-1 text-xs">Select a role to autofill the form, then choose Sign in.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {DEMO.map(([role, email, password]) => (
              <Button variant={demoRole === role ? "default" : "outline"} size="sm" key={role} type="button"
                      aria-pressed={demoRole === role}
                      onClick={() => { setDemoRole(role); clearErrors("root"); setGoogleError(""); setValue("email", email); setValue("password", password); }}>
                {role} demo
              </Button>
            ))}
          </div>
        </div>
      </Fade>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<Loading />}><LoginForm /></Suspense>;
}
