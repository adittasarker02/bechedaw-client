"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useDebounced, useFetch, patch } from "@/lib/hooks";
import { money, date } from "@/lib/format";
import { EmptyState, ErrorState, Modal, Pagination, Skeleton, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

function UserModal({ id, onClose }) {
  const { data, loading, error } = useFetch(() => api(`/users/${id}`), [id]);
  return (
    <Modal open title="User details" onClose={onClose} wide>
      {error ? <ErrorState message={error} /> : loading ? <Skeleton className="h-40" /> : (
        <div className="space-y-5 text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <p><b>Name:</b> {data.user.name}</p><p><b>Email:</b> {data.user.email}</p>
            <p><b>Role:</b> <span className="capitalize">{data.user.role}</span></p><p><b>Joined:</b> {date(data.user.createdAt)}</p>
            <p><b>Phone:</b> {data.user.phone || "-"}</p><p><b>Status:</b> {data.user.isBanned ? "Banned" : "Active"}</p>
          </div>
          <div>
            <h3 className="mb-2 font-bold">Orders placed ({data.orders.length})</h3>
            {data.orders.length === 0 ? <p className="text-mute">No orders.</p> : (
              <div className="table-wrap"><table className="table"><thead><tr><th>Item</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead>
                <tbody>{data.orders.map((o) => <tr key={o._id}><td>{o.listingTitle}</td><td>{money(o.amount)}</td><td><StatusBadge value={o.paymentStatus} /></td><td><StatusBadge value={o.status} /></td></tr>)}</tbody></table></div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function ManageUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const q = useDebounced(search);
  const [view, setView] = useState(null);
  const { data, meta, loading, error, reload } = useFetch(() => api("/users", { query: { page, search: q, role, limit: 10 } }), [page, q, role]);
  const { ask, dialog } = useConfirmAction(reload);

  return (
    <>
      <PageHeader title="Manage users" text="Search accounts, review their orders, ban or promote them." />
      <Toolbar>
        <input className="input !w-72" placeholder="Search by name or email" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search users" />
        <select className="input !w-auto" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} aria-label="Filter by role">
          <option value="">All roles</option><option value="user">Users</option><option value="seller">Sellers</option><option value="admin">Admins</option>
        </select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No users match your search" /></div> : (
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
              <tbody>{data.map((u) => (
                <tr key={u._id}>
                  <td className="font-semibold">{u.name}</td><td>{u.email}</td><td className="capitalize">{u.role}</td>
                  <td>{u.isBanned ? <span className="badge badge-red">Banned</span> : <span className="badge badge-green">Active</span>}</td><td>{date(u.createdAt)}</td>
                  <td><div className="flex flex-wrap gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => setView(u._id)}>Details</button>
                    {u.role !== "admin" && (
                      <>
                        <button className={`btn btn-sm ${u.isBanned ? "btn-primary" : "btn-danger"}`} onClick={() => ask({ title: u.isBanned ? "Unban this user?" : "Ban this user?", message: u.isBanned ? `${u.name} will be able to log in again.` : `${u.name} will be logged out and their listings hidden.`, danger: !u.isBanned, label: u.isBanned ? "Unban" : "Ban", success: u.isBanned ? "User unbanned" : "User banned", run: () => patch(`/users/${u._id}/ban`, { isBanned: !u.isBanned }) })}>{u.isBanned ? "Unban" : "Ban"}</button>
                        {!(u.role === "seller" && u.sellerStatus === "approved") && <button className="btn btn-accent btn-sm" onClick={() => ask({ title: "Promote to seller?", message: `${u.name} will be approved as a seller immediately.`, label: "Promote", success: "User promoted to seller", run: () => patch(`/users/${u._id}/promote`) })}>Promote</button>}
                      </>
                    )}
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {view && <UserModal id={view} onClose={() => setView(null)} />}
      {dialog}
    </>
  );
}
