"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useDebounced, useFetch, patch } from "@/lib/hooks";
import { money, date } from "@/lib/format";
import { EmptyState, ErrorState, Modal, Pagination, Skeleton, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

function Applications({ onDone }) {
  const { data, loading, error, reload } = useFetch(() => api("/seller-applications", { query: { status: "pending", limit: 20 } }), []);
  const { ask, dialog } = useConfirmAction(() => { reload(); onDone(); });
  const [doc, setDoc] = useState(null);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <section className="card mb-8 p-5">
      <h2 className="mb-4 text-lg font-bold">Pending applications {data && <span className="badge badge-yellow ml-2">{data.length}</span>}</h2>
      {loading ? <Skeleton className="h-24" /> : data.length === 0 ? <p className="text-sm text-mute">No applications are waiting for review.</p> : (
        <ul className="divide-y divide-line">
          {data.map((a) => (
            <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-bold">{a.businessName} <span className="font-normal text-mute">by {a.user?.name} ({a.user?.email})</span></p>
                <p className="line-clamp-1 text-sm text-mute">{a.businessDescription}</p><p className="text-xs text-mute">Applied {date(a.createdAt)}</p>
              </div>
              <div className="flex gap-2">
                {a.nidOrDocument && <button className="btn btn-outline btn-sm" onClick={() => setDoc(a.nidOrDocument)}>View document</button>}
                <button className="btn btn-primary btn-sm" onClick={() => ask({ title: "Approve this seller?", message: `${a.businessName} will be able to create listings.`, label: "Approve", success: "Seller approved", run: () => patch(`/seller-applications/${a._id}`, { decision: "approved" }) })}>Approve</button>
                <button className="btn btn-danger btn-sm" onClick={() => ask({ title: "Reject this application?", message: "The applicant is notified and can apply again.", danger: true, label: "Reject", success: "Application rejected", run: () => patch(`/seller-applications/${a._id}`, { decision: "rejected" }) })}>Reject</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!doc} title="Submitted document" onClose={() => setDoc(null)} wide>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={doc} alt="Seller document" className="w-full rounded-lg" /></Modal>
      {dialog}
    </section>
  );
}

function SellerModal({ id, onClose }) {
  const { data, loading, error } = useFetch(() => api(`/users/${id}`), [id]);
  return (
    <Modal open title="Seller details" onClose={onClose} wide>
      {error ? <ErrorState message={error} /> : loading ? <Skeleton className="h-40" /> : (
        <div className="space-y-5 text-sm">
          <p><b>{data.user.businessName}</b> · {data.user.email}</p>
          <div><h3 className="mb-2 font-bold">Listings ({data.listings.length})</h3>
            <ul className="space-y-1">{data.listings.map((l) => <li key={l._id} className="flex justify-between gap-3"><span className="truncate">{l.title}</span><span className="flex shrink-0 items-center gap-2">{money(l.price)} <StatusBadge value={l.status} /></span></li>)}</ul></div>
          <div><h3 className="mb-2 font-bold">Sales ({data.sales.length})</h3>
            {data.sales.length === 0 ? <p className="text-mute">No sales.</p> : <ul className="space-y-1">{data.sales.map((o) => <li key={o._id} className="flex justify-between gap-3"><span className="truncate">{o.listingTitle}</span><span className="flex shrink-0 items-center gap-2">{money(o.amount)} <StatusBadge value={o.status} /></span></li>)}</ul>}</div>
        </div>
      )}
    </Modal>
  );
}

export default function ManageSellers() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const q = useDebounced(search);
  const [view, setView] = useState(null);
  const { data, meta, loading, error, reload } = useFetch(() => api("/users", { query: { page, role: "seller", sellerStatus: status, search: q, limit: 8 } }), [page, status, q]);
  const { ask, dialog } = useConfirmAction(reload);

  return (
    <>
      <PageHeader title="Manage sellers" text="Review applications, suspend sellers and inspect their activity." />
      <Applications onDone={reload} />
      <Toolbar>
        <input className="input !w-64" placeholder="Search sellers" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search sellers" />
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by seller status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No sellers found" /></div> : (
            <table className="table">
              <thead><tr><th>Seller</th><th>Business</th><th>Seller status</th><th>Account</th><th>Actions</th></tr></thead>
              <tbody>{data.map((u) => (
                <tr key={u._id}>
                  <td><span className="font-semibold">{u.name}</span><br /><span className="text-xs text-mute">{u.email}</span></td><td>{u.businessName}</td>
                  <td><StatusBadge value={u.sellerStatus} /></td><td>{u.isBanned ? <span className="badge badge-red">Banned</span> : <span className="badge badge-green">Active</span>}</td>
                  <td><div className="flex flex-wrap gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => setView(u._id)}>Listings and sales</button>
                    {u.sellerStatus === "approved" && <button className="btn btn-outline btn-sm" onClick={() => ask({ title: "Suspend this seller?", message: "Their listings are hidden and they lose seller access. They stay a buyer.", danger: true, label: "Suspend", success: "Seller suspended", run: () => patch(`/users/${u._id}/suspend`) })}>Suspend</button>}
                    {u.sellerStatus === "rejected" && <button className="btn btn-accent btn-sm" onClick={() => ask({ title: "Restore as seller?", message: `${u.name} will be approved as a seller again.`, label: "Approve", success: "Seller restored", run: () => patch(`/users/${u._id}/promote`) })}>Approve</button>}
                    <button className={`btn btn-sm ${u.isBanned ? "btn-primary" : "btn-danger"}`} onClick={() => ask({ title: u.isBanned ? "Unban this seller?" : "Ban this seller?", message: u.isBanned ? "They can log in again." : "They are logged out and their listings are hidden.", danger: !u.isBanned, label: u.isBanned ? "Unban" : "Ban", success: u.isBanned ? "Seller unbanned" : "Seller banned", run: () => patch(`/users/${u._id}/ban`, { isBanned: !u.isBanned }) })}>{u.isBanned ? "Unban" : "Ban"}</button>
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {view && <SellerModal id={view} onClose={() => setView(null)} />}
      {dialog}
    </>
  );
}
