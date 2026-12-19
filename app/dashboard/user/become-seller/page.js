"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api, compressImage } from "@/lib/api";
import { useFetch, useUser, post } from "@/lib/hooks";
import { date } from "@/lib/format";
import { Field, Skeleton, Spinner, StatusBadge } from "@/components/ui";
import { PageHeader } from "@/components/dashboard/kit";

export default function BecomeSeller() {
  const router = useRouter();
  const { user, refresh } = useUser();
  const { data: application, loading, reload } = useFetch(() => api("/seller-applications/me"), []);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user?.role === "seller" && user.sellerStatus === "approved") router.replace("/dashboard/seller"); }, [user, router]);

  if (loading) return <Skeleton className="h-96" />;
  const pending = application?.status === "pending";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setForm({ ...form, nidOrDocument: await compressImage(file, 1100, 0.75) }); } catch (err) { toast.error(err.message); }
  }

  async function submit(e) {
    e.preventDefault();
    const found = {
      businessName: form.businessName.trim().length < 3 ? "Enter your business name" : "",
      businessDescription: form.businessDescription.trim().length < 20 ? "Describe your business in at least 20 characters" : "",
      nidOrDocument: form.nidOrDocument ? "" : "Upload a photo of your NID or trade document",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      await post("/seller-applications", form);
      toast.success("Application sent. An admin will review it soon.");
      await refresh();
      reload();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="Become a seller" text="Apply once. Our team reviews your details before you can post listings." />
      {application && (
        <div className="card mb-6 flex flex-wrap items-center gap-3 p-5">
          <p className="font-bold">Your latest application</p><StatusBadge value={application.status} />
          <span className="text-sm text-mute">{application.businessName} · sent {date(application.createdAt)}</span>
          {application.status === "rejected" && <span className="w-full text-sm text-lal-600">It was rejected. You can fix your details and apply again below.</span>}
        </div>
      )}
      {pending ? (
        <p className="card max-w-2xl p-6">Your application is waiting for admin review. We will notify you here and in your notifications as soon as it is decided.</p>
      ) : (
        <form onSubmit={submit} className="card max-w-2xl space-y-5 p-6" noValidate>
          <Field label="Business or shop name" error={errors.businessName}><input className="input" value={form.businessName} onChange={set("businessName")} /></Field>
          <Field label="Business description" error={errors.businessDescription}><textarea className="input min-h-28" value={form.businessDescription} onChange={set("businessDescription")} /></Field>
          <Field label="NID or business document (photo)" error={errors.nidOrDocument} hint="JPG, PNG or WEBP. Only admins can see it.">
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-nil-100 file:px-3 file:py-2 file:font-semibold" />
            {form.nidOrDocument && /* eslint-disable-next-line @next/next/no-img-element */ <img src={form.nidOrDocument} alt="Document preview" className="mt-3 h-32 rounded-lg border border-line" />}
          </Field>
          <button className="btn btn-primary" disabled={busy}>{busy && <Spinner className="size-4" />} Submit application</button>
        </form>
      )}
    </>
  );
}
