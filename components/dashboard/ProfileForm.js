"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { compressImage, api } from "@/lib/api";
import { useUser, patch } from "@/lib/hooks";
import { Avatar } from "@/components/Navbar";
import { Field, Spinner } from "@/components/ui";
import { PageHeader } from "./kit";

export default function ProfileForm() {
  const { user, refresh } = useUser();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user && !form) {
      api("/users/me").then(({ data }) => setForm({
        name: data.name || "", phone: data.phone || "", address: data.address || "", profileImage: data.profileImage || "",
        businessName: data.businessName || "", businessDescription: data.businessDescription || "",
      }));
    }
  }, [user, form]);

  if (!form) return <div className="skeleton h-96" />;
  const seller = user.role === "seller";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setForm({ ...form, profileImage: await compressImage(file, 320, 0.8) }); } catch (err) { toast.error(err.message); }
  }

  async function save(e) {
    e.preventDefault();
    const found = {
      name: form.name.trim().length < 2 ? "Enter your name" : "",
      phone: /^[0-9+\- ]{0,20}$/.test(form.phone) ? "" : "Enter a valid phone number",
      businessName: seller && form.businessName.trim().length < 3 ? "Enter your business name" : "",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      await patch("/users/me", form);
      await refresh();
      toast.success("Profile updated");
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="Profile settings" text={seller ? "Your personal and business details." : "Keep your contact details up to date."} />
      <form onSubmit={save} className="card max-w-2xl space-y-5 p-6" noValidate>
        <div className="flex items-center gap-4">
          <Avatar user={{ name: form.name, image: form.profileImage }} size={72} />
          <label className="btn btn-outline btn-sm cursor-pointer">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pick} /></label>
        </div>
        <Field label="Email"><input className="input bg-nil-50" value={user.email} readOnly /></Field>
        <Field label="Full name" error={errors.name}><input className="input" value={form.name} onChange={set("name")} /></Field>
        <Field label="Phone number" error={errors.phone}><input className="input" value={form.phone} onChange={set("phone")} /></Field>
        <Field label="Address"><textarea className="input min-h-20" value={form.address} onChange={set("address")} /></Field>
        {seller && (
          <>
            <Field label="Business name" error={errors.businessName}><input className="input" value={form.businessName} onChange={set("businessName")} /></Field>
            <Field label="Business description"><textarea className="input min-h-24" value={form.businessDescription} onChange={set("businessDescription")} /></Field>
          </>
        )}
        <button className="btn btn-primary" disabled={busy}>{busy && <Spinner className="size-4" />} Save changes</button>
      </form>
    </>
  );
}
