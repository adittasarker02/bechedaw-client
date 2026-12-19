"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { api, uploadImage } from "@/lib/api";
import { useFetch, post, patch } from "@/lib/hooks";
import { CONDITIONS } from "@/lib/format";
import { ErrorState, Field, Skeleton, Spinner } from "@/components/ui";
import { PageHeader } from "./kit";

const blank = { title: "", description: "", categoryId: "", condition: "used", price: "", location: "", images: [] };

export default function ListingForm({ editing }) {
  const router = useRouter();
  const { id } = useParams();
  const categories = useFetch(() => api("/categories", { auth: false }), []);
  const existing = useFetch(() => (editing ? api(`/listings/${id}`) : Promise.resolve({ data: null })), [id]);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const l = existing.data;
    if (l) setForm({ title: l.title, description: l.description, categoryId: l.categoryId, condition: l.condition, price: String(l.price), location: l.location, images: l.images });
  }, [existing.data]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function addImages(e) {
    const files = [...(e.target.files || [])].slice(0, 4 - form.images.length);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(uploadImage));
      setForm((f) => ({ ...f, images: [...f.images, ...urls].slice(0, 4) }));
    } catch (err) { toast.error(err.message); } finally { setUploading(false); }
  }

  async function submit(e) {
    e.preventDefault();
    const price = Number(form.price);
    const found = {
      title: form.title.trim().length < 5 ? "Title needs at least 5 characters" : "",
      description: form.description.trim().length < 20 ? "Description needs at least 20 characters" : "",
      categoryId: form.categoryId ? "" : "Select a category",
      price: !price || price <= 0 ? "Enter a price greater than 0" : "",
      location: form.location.trim().length < 2 ? "Enter the item's location" : "",
      images: form.images.length ? "" : "Add at least one image",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      const body = { ...form, price };
      if (editing) await patch(`/listings/${id}`, body); else await post("/listings", body);
      toast.success(editing ? "Listing updated" : "Listing submitted. It goes live after admin approval.");
      router.push("/dashboard/seller/listings");
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  if (existing.error) return <ErrorState message={existing.error} />;
  if (editing && existing.loading) return <Skeleton className="h-96 max-w-3xl" />;

  return (
    <>
      <PageHeader title={editing ? "Edit listing" : "Create listing"} text={editing ? "Changing the item details sends it back for approval." : "New listings are reviewed by an admin before buyers can see them."} />
      <form onSubmit={submit} className="card max-w-3xl space-y-5 p-6" noValidate>
        <Field label="Title" error={errors.title}><input className="input" value={form.title} onChange={set("title")} maxLength={100} /></Field>
        <Field label="Description" error={errors.description}><textarea className="input min-h-32" value={form.description} onChange={set("description")} maxLength={3000} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" error={errors.categoryId}>
            <select className="input" value={form.categoryId} onChange={set("categoryId")}>
              <option value="">Select a category</option>{categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Condition">
            <select className="input" value={form.condition} onChange={set("condition")}>{Object.entries(CONDITIONS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </Field>
          <Field label="Price (BDT)" error={errors.price}><input className="input" type="number" min="1" value={form.price} onChange={set("price")} /></Field>
          <Field label="Location" error={errors.location}><input className="input" placeholder="e.g. Gulshan, Dhaka" value={form.location} onChange={set("location")} /></Field>
        </div>
        <Field label={`Images (${form.images.length}/4)`} error={errors.images} hint="The first image is the cover. JPG, PNG or WEBP.">
          <div className="flex flex-wrap gap-3">
            {form.images.map((src, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Upload ${i + 1}`} className="size-24 rounded-xl border-2 border-nil-950 object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== i) })} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-lal-600 text-white"><X size={14} /></button>
              </div>
            ))}
            {form.images.length < 4 && (
              <label className="grid size-24 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-nil-700 text-nil-700 hover:bg-nil-50">
                {uploading ? <Spinner /> : <ImagePlus />}
                <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={addImages} />
              </label>
            )}
          </div>
        </Field>
        <button className="btn btn-primary" disabled={busy || uploading}>{busy && <Spinner className="size-4" />} {editing ? "Save changes" : "Submit for approval"}</button>
      </form>
    </>
  );
}
