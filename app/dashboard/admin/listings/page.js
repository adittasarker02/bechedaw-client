"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { api } from "@/lib/api";
import { useDebounced, useFetch, patch, del } from "@/lib/hooks";
import { money, date } from "@/lib/format";
import { EmptyState, ErrorState, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

export default function ManageListings() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounced(search);
  const categories = useFetch(() => api("/categories", { auth: false }), []);
  const { data, meta, loading, error, reload } = useFetch(() => api("/listings/admin", { query: { page, status, sort, category, search: q, limit: 8 } }), [page, status, sort, category, q]);
  const { ask, dialog } = useConfirmAction(reload);
  const reset = (set) => (e) => { set(e.target.value); setPage(1); };

  return (
    <>
      <PageHeader title="Manage listings" text="Approve new listings, feature the best ones and remove anything inappropriate." />
      <Toolbar>
        <input className="input !w-64" placeholder="Search listings" value={search} onChange={reset(setSearch)} aria-label="Search listings" />
        <select className="input !w-auto" value={status} onChange={reset(setStatus)} aria-label="Filter by status"><option value="">All statuses</option>{["pending", "active", "rejected", "sold"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={category} onChange={reset(setCategory)} aria-label="Filter by category"><option value="">All categories</option>{categories.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>
        <select className="input !w-auto" value={sort} onChange={reset(setSort)} aria-label="Sort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="price_asc">Price low to high</option><option value="price_desc">Price high to low</option><option value="popular">Most viewed</option></select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="Nothing here" text="No listings match these filters." /></div> : (
            <table className="table">
              <thead><tr><th>Listing</th><th>Seller</th><th>Price</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>{data.map((l) => (
                <tr key={l._id}>
                  <td><div className="flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={l.images[0]} alt="" className="size-12 rounded-lg object-cover" />
                    <div><Link href={`/listings/${l._id}`} className="line-clamp-1 max-w-56 font-semibold hover:underline">{l.title}</Link><span className="text-xs text-mute">{l.category?.name}</span></div></div></td>
                  <td>{l.seller?.businessName || l.seller?.name}</td><td className="font-bold">{money(l.price)}</td>
                  <td><div className="flex items-center gap-1"><StatusBadge value={l.status} />{l.isFeatured && <Star size={14} className="fill-genda-500 text-genda-500" aria-label="Featured" />}</div></td><td>{date(l.createdAt)}</td>
                  <td><div className="flex flex-wrap gap-2">
                    {l.status === "pending" && (<>
                      <button className="btn btn-primary btn-sm" onClick={() => ask({ title: "Approve listing?", message: "It becomes visible to everyone.", label: "Approve", success: "Listing approved", run: () => patch(`/listings/${l._id}/status`, { status: "approved" }) })}>Approve</button>
                      <button className="btn btn-outline btn-sm" onClick={() => ask({ title: "Reject listing?", message: "The seller is notified and can edit and resubmit.", danger: true, label: "Reject", success: "Listing rejected", run: () => patch(`/listings/${l._id}/status`, { status: "rejected" }) })}>Reject</button></>)}
                    {l.status === "active" && <button className="btn btn-outline btn-sm" onClick={() => ask({ title: l.isFeatured ? "Unfeature listing?" : "Feature listing?", message: l.isFeatured ? "It leaves the homepage." : "It appears in the homepage hero and featured section.", label: "Yes", success: l.isFeatured ? "Listing unfeatured" : "Listing featured", run: () => patch(`/listings/${l._id}/feature`, { isFeatured: !l.isFeatured }) })}>{l.isFeatured ? "Unfeature" : "Feature"}</button>}
                    <button className="btn btn-danger btn-sm" onClick={() => ask({ title: "Remove this listing?", message: "It is removed from the marketplace and the seller is notified. Past orders are kept.", danger: true, label: "Remove", success: "Listing removed", run: () => del(`/listings/${l._id}`) })}>Remove</button>
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {dialog}
    </>
  );
}
