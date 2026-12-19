"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, uploadImage } from "@/lib/api";
import { useFetch, post, patch, del } from "@/lib/hooks";
import { EmptyState, ErrorState, Field, Modal, Spinner, TableSkeleton } from "@/components/ui";
import { PageHeader } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

const blank = { name: "", description: "", image: "", isActive: true };

function CategoryForm({ category, onClose, onSaved }) {
  const [form, setForm] = useState(category || blank);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setForm({ ...form, image: await uploadImage(file) }); } catch (err) { toast.error(err.message); }
  }
  async function save(e) {
    e.preventDefault();
    const found = { name: form.name.trim().length < 2 ? "Enter a category name" : "", image: form.image ? "" : "Add an image" };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      const body = { name: form.name, description: form.description, image: form.image, isActive: form.isActive };
      if (category) await patch(`/categories/${category._id}`, body); else await post("/categories", body);
      toast.success(category ? "Category updated" : "Category created");
      onSaved();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <Modal open title={category ? "Edit category" : "New category"} onClose={onClose}>
      <form onSubmit={save} className="space-y-4" noValidate>
        <Field label="Name" error={errors.name}><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Description"><textarea className="input min-h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        <Field label="Image" error={errors.image}>
          {form.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={form.image} alt="" className="mb-2 h-24 rounded-lg border border-line" />}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-nil-100 file:px-3 file:py-2 file:font-semibold" />
        </Field>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-nil-900" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (visible to buyers)</label>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner className="size-4" />} Save category</button>
      </form>
    </Modal>
  );
}

export default function ManageCategories() {
  const { data, loading, error, reload } = useFetch(() => api("/categories/admin"), []);
  const [editing, setEditing] = useState(null);
  const { ask, dialog } = useConfirmAction(reload);

  return (
    <>
      <PageHeader title="Manage categories" action={<button className="btn btn-accent" onClick={() => setEditing({})}><Plus size={17} /> New category</button>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No categories" /></div> : (
            <table className="table">
              <thead><tr><th>Category</th><th>Description</th><th>Listings</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{data.map((c) => (
                <tr key={c._id}>
                  <td><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={c.image} alt="" className="size-12 rounded-lg object-cover" /><b>{c.name}</b></div></td>
                  <td className="max-w-64 text-mute"><span className="line-clamp-2">{c.description}</span></td><td>{c.listingCount}</td>
                  <td>{c.isActive ? <span className="badge badge-green">Active</span> : <span className="badge badge-gray">Hidden</span>}</td>
                  <td><div className="flex gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => setEditing(c)}><Pencil size={14} /> Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => ask({ title: "Delete this category?", message: "Categories that have listings cannot be deleted. Hide them instead.", danger: true, label: "Delete", success: "Category deleted", run: () => del(`/categories/${c._id}`) })}><Trash2 size={14} /> Delete</button>
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      {editing && <CategoryForm category={editing._id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
      {dialog}
    </>
  );
}
