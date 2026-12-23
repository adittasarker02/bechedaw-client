"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { emailError, safeNext } from "@/lib/validate";
import AuthShell, { AuthLink } from "./AuthShell";
import GoogleButton from "./GoogleButton";
import { Field, Spinner } from "./ui";

export default function LoginForm({ admin = false }) {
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
    if (admin) {
      const { data } = await authClient.getSession();
      if (data?.user?.role !== "admin") {
        await authClient.signOut();
        clearToken();
        toast.error("This account is not an admin. Use the regular login instead.");
        return;
      }
    }
    toast.success("Welcome back");
    router.replace(admin ? "/dashboard/admin" : next);
    router.refresh();
  }

  return (
    <AuthShell
      title={admin ? "Admin login" : "Log in"}
      subtitle={admin ? "For platform administrators only." : "Pick up where you left off."}
      footer={admin ? <>Not an admin? <AuthLink href="/login">Back to regular login</AuthLink></> : <>New here? <AuthLink href="/register">Create an account</AuthLink></>}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}>
          <input className="input" type="email" autoComplete="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password" error={errors.password}>
          <input className="input" type="password" autoComplete="current-password" value={form.password} aria-invalid={!!errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner className="size-4" />} Log in</button>
      </form>
      {!admin && <GoogleButton callbackURL={next} />}
      {!admin && (
        <p className="mt-6 rounded-xl border border-dashed border-nil-700 bg-nil-50 p-3 text-center text-sm">
          Platform admin? <Link href="/admin-login" className="font-bold underline">Admin login</Link>
        </p>
      )}
    </AuthShell>
  );
}
