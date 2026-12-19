"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useDebounced, useFetch, del } from "@/lib/hooks";
import { money, date } from "@/lib/format";
import { ConfirmDialog, EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";

export default function MyListings() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounced(search);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, meta, loading, error, reload } = useFetch(() => api("/listings/mine", { query: { page, status, search: q, limit: 8 } }), [page, status, q]);

  async function remove() {
    setBusy(true);
    try { await del(`/listings/${target._id}`); toast.success("Listing deleted. Past orders are kept."); setTarget(null); reload(); }
    catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="My listings" action={<Link href="/dashboard/seller/listings/create" className="btn btn-accent"><Plus size={17} /> Create listing</Link>} />
      <Toolbar>
        <input className="input !w-64" placeholder="Search your listings" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search listings" />
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="">All statuses</option>{["active", "pending", "rejected", "sold"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No listings found" text="Create your first listing and it will be reviewed by an admin." action={<Link href="/dashboard/seller/listings/create" className="btn btn-primary btn-sm">Create listing</Link>} /></div> : (
            <table className="table">
              <thead><tr><th>Listing</th><th>Price</th><th>Status</th><th>Views</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>{data.map((l) => (
                <tr key={l._id}>
                  <td><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={l.images[0]} alt="" className="size-12 rounded-lg object-cover" /><span className="line-clamp-1 max-w-56 font-semibold">{l.title}</span></div></td>
                  <td className="font-bold">{money(l.price)}</td><td><StatusBadge value={l.status} /></td><td>{l.views}</td><td>{date(l.createdAt)}</td>
                  <td><div className="flex gap-2">
                    {l.status !== "sold" && <Link href={`/dashboard/seller/listings/${l._id}/edit`} className="btn btn-outline btn-sm"><Pencil size={14} /> Edit</Link>}
                    <button className="btn btn-danger btn-sm" onClick={() => setTarget(l)}><Trash2 size={14} /> Delete</button>
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      <ConfirmDialog open={!!target} danger busy={busy} title="Delete this listing?" message={`"${target?.title}" will disappear from the marketplace. Orders already placed for it are not affected.`} confirmLabel="Delete listing" onClose={() => setTarget(null)} onConfirm={remove} />
    </>
  );
}
