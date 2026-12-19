"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { compressImage, clearToken } from "@/lib/api";
import { emailError, passwordError } from "@/lib/validate";
import AuthShell, { AuthLink } from "./AuthShell";
import GoogleButton from "./GoogleButton";
import { Field, Spinner } from "./ui";

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", businessName: "", role: useSearchParams().get("role") === "sell" ? "sell" : "buy" });
  const [image, setImage] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const selling = form.role === "sell";

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setImage(await compressImage(file, 256, 0.8)); } catch (err) { toast.error(err.message); }
  }

  async function submit(e) {
    e.preventDefault();
    const found = {
      name: form.name.trim().length < 2 ? "Enter your full name" : "",
      email: emailError(form.email),
      password: passwordError(form.password),
      businessName: selling && form.businessName.trim().length < 3 ? "Enter your shop or business name" : "",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    clearToken();
    const { error } = await authClient.signUp.email({
      name: form.name.trim(), email: form.email, password: form.password,
      image: image || undefined, wantsToSell: selling, businessName: selling ? form.businessName.trim() : undefined,
    });
    setBusy(false);
    if (error) {
      toast.error(/exist|already/i.test(error.message || "") ? "This email is already registered. Try logging in." : error.message || "Could not create the account");
      return;
    }
    toast.success(selling ? "Account created. An admin will review your seller request." : "Account created. Welcome to Bechedaw.com");
    router.replace("/dashboard");
    router.refresh();
  }

  const option = (value, Icon, title, text) => (
    <label className={`flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-4 ${form.role === value ? "border-nil-900 bg-nil-50" : "border-line bg-white"}`}>
      <input type="radio" name="role" className="sr-only" checked={form.role === value} onChange={() => setForm({ ...form, role: value })} />
      <Icon size={22} /> <span className="font-bold">{title}</span> <span className="text-xs text-mute">{text}</span>
    </label>
  );

  return (
    <AuthShell title="Create your account" subtitle="Join the community in under a minute." footer={<>Already registered? <AuthLink href="/login">Log in</AuthLink></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="label">I want to</legend>
          {option("buy", ShoppingBag, "Buy", "Active right away")}
          {option("sell", Store, "Sell", "Needs admin approval")}
        </fieldset>
        <Field label="Full name" error={errors.name}><input className="input" autoComplete="name" value={form.name} onChange={set("name")} aria-invalid={!!errors.name} /></Field>
        <Field label="Email" error={errors.email}><input className="input" type="email" autoComplete="email" value={form.email} onChange={set("email")} aria-invalid={!!errors.email} /></Field>
        <Field label="Password" error={errors.password} hint="At least 6 characters, with an uppercase and a lowercase letter">
          <input className="input" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} aria-invalid={!!errors.password} />
        </Field>
        {selling && <Field label="Shop or business name" error={errors.businessName}><input className="input" value={form.businessName} onChange={set("businessName")} aria-invalid={!!errors.businessName} /></Field>}
        <Field label="Profile image (optional)">
          <div className="flex items-center gap-3">
            {image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={image} alt="Preview" className="size-12 rounded-full border-2 border-nil-950 object-cover" /> : <span className="size-12 rounded-full border-2 border-dashed border-line" />}
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-nil-100 file:px-3 file:py-2 file:font-semibold" />
          </div>
        </Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner className="size-4" />} Create account</button>
      </form>
      <GoogleButton />
    </AuthShell>
  );
}
