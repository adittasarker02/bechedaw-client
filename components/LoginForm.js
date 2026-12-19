"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { emailError, safeNext } from "@/lib/validate";
import AuthShell, { AuthLink } from "./AuthShell";
import GoogleButton from "./GoogleButton";
import { Field, Spinner } from "./ui";

const DEMO = [["Admin", "admin@bechedaw.com"], ["Seller", "seller@bechedaw.com"], ["Buyer", "buyer@bechedaw.com"]];

export default function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const found = { email: emailError(form.email), password: form.password ? "" : "Enter your password" };
    setErrors(found);
    if (found.email || found.password) return;
    setBusy(true);
    clearToken();
    const { error } = await authClient.signIn.email(form);
    setBusy(false);
    if (error) {
      toast.error(error.status === 401 || error.code === "INVALID_EMAIL_OR_PASSWORD" ? "Wrong email or password" : error.message || "Could not log in");
      return;
    }
    toast.success("Welcome back");
    router.replace(next);
    router.refresh();
  }

  return (
    <AuthShell title="Log in" subtitle="Pick up where you left off." footer={<>New here? <AuthLink href="/register">Create an account</AuthLink></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" autoComplete="current-password" value={form.password} aria-invalid={!!errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner className="size-4" />} Log in</button>
      </form>
      <GoogleButton callbackURL={next} />
      <div className="mt-8 rounded-xl border border-dashed border-nil-700 bg-nil-50 p-4 text-sm">
        <p className="font-bold">Demo accounts (password Demo@1234)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO.map(([role, email]) => (
            <button key={role} type="button" className="btn btn-outline btn-sm" onClick={() => setForm({ email, password: "Demo@1234" })}>{role}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
