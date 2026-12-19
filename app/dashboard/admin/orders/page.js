"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useDebounced, useFetch, patch } from "@/lib/hooks";
import { money, date, dateTime } from "@/lib/format";
import { EmptyState, ErrorState, Modal, Pagination, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

export default function ManageOrders() {
  const [f, setF] = useState({ search: "", status: "", paymentStatus: "", from: "", to: "", refund: "" });
  const [page, setPage] = useState(1);
  const [view, setView] = useState(null);
  const q = useDebounced(f.search);
  const { data, meta, loading, error, reload } = useFetch(() => api("/orders/admin", { query: { ...f, search: q, page, limit: 8 } }), [page, q, f.status, f.paymentStatus, f.from, f.to, f.refund]);
  const { ask, dialog } = useConfirmAction(reload);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };

  return (
    <>
      <PageHeader title="Manage orders" text="Every order on the platform, with refund requests." />
      <Toolbar>
        <input className="input !w-64" placeholder="Order ID, buyer, seller or item" value={f.search} onChange={set("search")} aria-label="Search orders" />
        <select className="input !w-auto" value={f.status} onChange={set("status")} aria-label="Order status"><option value="">Any order status</option>{["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={f.paymentStatus} onChange={set("paymentStatus")} aria-label="Payment status"><option value="">Any payment status</option>{["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <select className="input !w-auto" value={f.refund} onChange={set("refund")} aria-label="Refunds"><option value="">All orders</option><option value="requested">Refund requested</option></select>
        <input className="input !w-auto" type="date" value={f.from} onChange={set("from")} aria-label="From date" />
        <input className="input !w-auto" type="date" value={f.to} onChange={set("to")} aria-label="To date" />
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No orders found" /></div> : (
            <table className="table">
              <thead><tr><th>Order</th><th>Item</th><th>Buyer</th><th>Seller</th><th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{data.map((o) => (
                <tr key={o._id}>
                  <td className="font-mono text-xs">#{o._id.slice(-8)}<br /><span className="font-sans text-mute">{date(o.createdAt)}</span></td>
                  <td className="max-w-48"><span className="line-clamp-1">{o.listingTitle}</span></td><td>{o.buyer?.name}</td><td>{o.seller?.name}</td>
                  <td className="font-bold">{money(o.amount)}</td><td><StatusBadge value={o.paymentStatus} /></td>
                  <td><StatusBadge value={o.status} />{o.refundRequest?.status === "requested" && <span className="badge badge-yellow mt-1">Refund requested</span>}</td>
                  <td><div className="flex flex-wrap gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => setView(o)}>Details</button>
                    {o.refundRequest?.status === "requested" && (<>
                      <button className="btn btn-primary btn-sm" onClick={() => ask({ title: "Approve refund?", message: "The order and payment are marked refunded and the item is relisted. Send the money back through the gateway dashboard.", label: "Approve refund", success: "Refund approved", run: () => patch(`/orders/${o._id}/refund`, { decision: "approved" }) })}>Refund</button>
                      <button className="btn btn-danger btn-sm" onClick={() => ask({ title: "Reject refund?", message: "The buyer is told the request was declined.", danger: true, label: "Reject", success: "Refund rejected", run: () => patch(`/orders/${o._id}/refund`, { decision: "rejected" }) })}>Decline</button></>)}
                  </div></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {view && (
        <Modal open title={`Order #${view._id.slice(-8)}`} onClose={() => setView(null)}>
          <dl className="space-y-2 text-sm">
            {[["Item", view.listingTitle], ["Amount", money(view.amount)], ["Buyer", `${view.buyer?.name} (${view.buyer?.email})`], ["Seller", `${view.seller?.name} (${view.seller?.email})`], ["Placed", dateTime(view.createdAt)], ["Ship to", `${view.shippingAddress.name}, ${view.shippingAddress.address}, ${view.shippingAddress.city}, ${view.shippingAddress.phone}`], ["Refund", view.refundRequest ? `${view.refundRequest.status}: ${view.refundRequest.reason || "no reason"}` : "None"]].map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-20 shrink-0 font-bold">{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </Modal>
      )}
      {dialog}
    </>
  );
}
