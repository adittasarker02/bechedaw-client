"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Download, Star as StarIcon, Truck, PackageCheck, XCircle, Undo2 } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch, patch, post } from "@/lib/hooks";
import { money, date, dateTime } from "@/lib/format";
import { ConfirmDialog, EmptyState, ErrorState, Field, Modal, Pagination, Skeleton, Spinner, StatusBadge, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "./kit";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export async function downloadReceipt(order) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  pdf.setFontSize(22).text("Bechedaw.com", 20, 25);
  pdf.setFontSize(12).text("Payment receipt", 20, 35);
  const rows = [
    ["Order", String(order._id)], ["Date", date(order.createdAt)], ["Item", order.listingTitle],
    ["Seller", order.seller?.businessName || order.seller?.name || ""], ["Amount paid", `BDT ${order.amount}`],
    ["Payment status", order.paymentStatus], ["Order status", order.status],
    ["Ship to", `${order.shippingAddress?.name}, ${order.shippingAddress?.address}, ${order.shippingAddress?.city}`],
  ];
  rows.forEach(([k, v], i) => {
    pdf.setFont(undefined, "bold").text(`${k}:`, 20, 55 + i * 10);
    pdf.setFont(undefined, "normal").text(String(v).slice(0, 80), 62, 55 + i * 10);
  });
  pdf.save(`receipt-${String(order._id).slice(-8)}.pdf`);
}

function ReviewModal({ order, onClose, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (comment.trim().length < 5) return setError("Write at least 5 characters");
    setBusy(true);
    try {
      await post("/reviews", { orderId: order._id, rating, comment });
      toast.success("Thanks for your review");
      onDone();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <Modal open title="Rate this seller" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-mute">{order.listingTitle}</p>
        <div className="flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
              <StarIcon size={32} className={n <= rating ? "fill-genda-500 text-genda-500" : "text-line"} />
            </button>
          ))}
        </div>
        <Field label="Your review" error={error}><textarea className="input min-h-28" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} /></Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner className="size-4" />} Submit review</button>
      </form>
    </Modal>
  );
}

// Buyer actions that appear in both the list and the detail view.
function useOrderActions(reload) {
  const [confirm, setConfirm] = useState(null);
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(order, action, reason) {
    setBusy(true);
    try {
      await patch(`/orders/${order._id}/action`, { action, reason });
      toast.success({ ship: "Marked as shipped", deliver: "Marked as delivered", cancel: "Order cancelled", refund: "Refund requested" }[action]);
      setConfirm(null);
      reload();
    } catch (err) { toast.error(err.message); } finally { setBusy(false); }
  }

  const dialogs = (
    <>
      <ConfirmDialog
        open={!!confirm} busy={busy} danger={confirm?.action === "cancel"} onClose={() => setConfirm(null)}
        title={{ deliver: "Confirm delivery?", cancel: "Cancel this order?", refund: "Request a refund?", ship: "Mark as shipped?" }[confirm?.action] || ""}
        message={{ deliver: "Only confirm once the item is in your hands. You can review the seller afterwards.", cancel: "The order will be closed and the item stays available.", refund: "An admin will review your request and decide.", ship: "The buyer will be told the item is on its way." }[confirm?.action]}
        confirmLabel="Yes, continue" onConfirm={() => run(confirm.order, confirm.action)}
      />
      {review && <ReviewModal order={review} onClose={() => setReview(null)} onDone={() => { setReview(null); reload(); }} />}
    </>
  );
  return { ask: (order, action) => setConfirm({ order, action }), openReview: setReview, dialogs };
}

export function OrdersTable({ mode, base, title, text }) {
  // mode: "purchases" (buyer) | "sales" (seller)
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const endpoint = mode === "sales" ? "/orders/sales" : "/orders/my";
  const { data, meta, loading, error, reload } = useFetch(() => api(endpoint, { query: { page, status, limit: 8 } }), [page, status, endpoint]);
  const actions = useOrderActions(reload);

  return (
    <>
      <PageHeader title={title} text={text} />
      <Toolbar>
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by order status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? (
            <div className="p-6"><EmptyState title={mode === "sales" ? "No sales yet" : "No orders yet"} text={mode === "sales" ? "Orders appear here after a buyer pays for one of your listings." : "Find something you like and your orders will show up here."} action={mode === "sales" ? null : <Link href="/listings" className="btn btn-primary btn-sm">Browse listings</Link>} /></div>
          ) : (
            <table className="table">
              <thead><tr><th>Order</th><th>Item</th><th>{mode === "sales" ? "Buyer" : "Seller"}</th><th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {data.map((o) => (
                  <tr key={o._id}>
                    <td className="font-mono text-xs">#{o._id.slice(-8)}</td>
                    <td className="max-w-56"><span className="line-clamp-1 font-semibold">{o.listingTitle}</span><span className="text-xs text-mute">{date(o.createdAt)}</span></td>
                    <td>{mode === "sales" ? o.buyer?.name : o.seller?.businessName || o.seller?.name}</td>
                    <td className="font-bold">{money(o.amount)}</td>
                    <td><StatusBadge value={o.paymentStatus} /></td>
                    <td><StatusBadge value={o.status} /></td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        {mode === "sales" ? (
                          <>
                            {o.status === "confirmed" && <button className="btn btn-primary btn-sm" onClick={() => actions.ask(o, "ship")}><Truck size={14} /> Ship</button>}
                            {o.status === "shipped" && <button className="btn btn-outline btn-sm" onClick={() => actions.ask(o, "deliver")}><PackageCheck size={14} /> Delivered</button>}
                          </>
                        ) : (
                          <>
                            {o.status === "shipped" && <button className="btn btn-primary btn-sm" onClick={() => actions.ask(o, "deliver")}>Mark delivered</button>}
                            {o.status === "pending" && <button className="btn btn-danger btn-sm" onClick={() => actions.ask(o, "cancel")}>Cancel</button>}
                            {o.status === "delivered" && !o.review && <button className="btn btn-accent btn-sm" onClick={() => actions.openReview(o)}>Review</button>}
                          </>
                        )}
                        {mode !== "sales" && <Link href={`${base}/${o._id}`} className="btn btn-outline btn-sm">Details</Link>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {actions.dialogs}
    </>
  );
}

const TIMELINE = [["createdAt", "Order placed"], ["confirmedAt", "Payment confirmed"], ["shippedAt", "Shipped by seller"], ["deliveredAt", "Delivered"]];

export function OrderDetail({ back }) {
  const { id } = useParams();
  const { data: o, loading, error, reload } = useFetch(() => api(`/orders/${id}`), [id]);
  const actions = useOrderActions(reload);

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading || !o) return <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-80" /></div>;

  const cancelled = ["cancelled", "refunded"].includes(o.status);
  return (
    <>
      <PageHeader title={`Order #${o._id.slice(-8)}`} text={`Placed on ${dateTime(o.createdAt)}`} action={<Link href={back} className="btn btn-outline btn-sm">Back to orders</Link>} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card flex gap-5 p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.listingImage} alt="" className="size-28 rounded-xl border border-line object-cover" />
            <div className="min-w-0">
              <Link href={`/listings/${o.listingId}`} className="text-xl font-bold hover:underline">{o.listingTitle}</Link>
              <p className="mt-1 text-2xl font-extrabold">{money(o.amount)}</p>
              <div className="mt-2 flex gap-2"><StatusBadge value={o.status} /><StatusBadge value={o.paymentStatus} /></div>
            </div>
          </section>
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-bold">Order timeline</h2>
            {cancelled ? <p className="flex items-center gap-2 font-semibold text-lal-600"><XCircle size={18} /> This order is {o.status}.</p> : (
              <ol className="space-y-4 border-l-2 border-line pl-6">
                {TIMELINE.map(([key, label]) => (
                  <li key={key} className="relative">
                    <span className={`absolute -left-[33px] top-1 size-4 rounded-full border-2 border-nil-950 ${o[key] ? "bg-genda-500" : "bg-white"}`} />
                    <p className={o[key] ? "font-bold" : "text-mute"}>{label}</p>
                    {o[key] && <p className="text-xs text-mute">{dateTime(o[key])}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 text-lg font-bold">Payments</h2>
            {o.payments.length === 0 ? <p className="text-sm text-mute">No payment attempts yet.</p> : (
              <div className="table-wrap"><table className="table"><thead><tr><th>Transaction</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>{o.payments.map((p) => <tr key={p._id}><td className="font-mono text-xs">{p.transactionId}</td><td>{money(p.amount)}</td><td><StatusBadge value={p.status} /></td><td>{dateTime(p.createdAt)}</td></tr>)}</tbody></table></div>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 text-lg font-bold">Actions</h2>
            <div className="grid gap-3">
              {o.viewer.isBuyer && o.status === "shipped" && <button className="btn btn-primary" onClick={() => actions.ask(o, "deliver")}><PackageCheck size={17} /> Mark as Delivered</button>}
              {o.viewer.isBuyer && o.status === "delivered" && !o.review && <button className="btn btn-accent" onClick={() => actions.openReview(o)}><StarIcon size={17} /> Leave a Review</button>}
              {o.viewer.isBuyer && o.status === "pending" && <button className="btn btn-danger" onClick={() => actions.ask(o, "cancel")}>Cancel order</button>}
              {o.viewer.isBuyer && o.paymentStatus === "paid" && !o.refundRequest && !cancelled && <button className="btn btn-outline" onClick={() => actions.ask(o, "refund")}><Undo2 size={17} /> Request refund</button>}
              {o.paymentStatus === "paid" && <button className="btn btn-outline" onClick={() => downloadReceipt(o)}><Download size={17} /> Download receipt</button>}
              {o.refundRequest && <p className="rounded-lg bg-genda-100 p-3 text-sm">Refund {o.refundRequest.status}.</p>}
              {o.review && <p className="rounded-lg bg-sabuj-100 p-3 text-sm">You rated this seller {o.review.rating}/5.</p>}
            </div>
          </section>
          <section className="card space-y-1 p-5 text-sm">
            <h2 className="mb-2 text-lg font-bold">Seller</h2>
            <p className="font-semibold">{o.seller?.businessName || o.seller?.name}</p>
            {o.seller?.phone && <p className="text-mute">{o.seller.phone}</p>}
            <h2 className="mb-2 mt-5 text-lg font-bold">Shipping to</h2>
            <p>{o.shippingAddress.name}</p><p className="text-mute">{o.shippingAddress.address}, {o.shippingAddress.city}</p><p className="text-mute">{o.shippingAddress.phone}</p>
          </section>
        </aside>
      </div>
      {actions.dialogs}
    </>
  );
}

export function PaymentHistory({ endpoint, title, showParties, text }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const { data, meta, extra, loading, error, reload } = useFetch(() => api(endpoint, { query: { page, status, search, limit: 10 } }), [page, status, search]);
  return (
    <>
      <PageHeader title={title} text={text} />
      <Toolbar>
        <input className="input !w-64" placeholder="Search by transaction ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search transactions" />
        <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
          <option value="">All statuses</option>{["pending", "paid", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}
        </select>
        {extra && <p className="ml-auto text-sm font-semibold">Paid total: <span className="font-display text-xl font-extrabold">{money(extra.revenue)}</span></p>}
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No transactions found" text="Payments will be listed here once an order is placed." /></div> : (
            <table className="table">
              <thead><tr><th>Transaction ID</th><th>Order</th>{showParties && <><th>Buyer</th><th>Seller</th></>}<th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>{data.map((p) => (
                <tr key={p._id}>
                  <td className="font-mono text-xs">{p.transactionId}</td><td className="font-mono text-xs">#{p.orderId.slice(-8)}</td>
                  {showParties && <><td>{p.buyer?.name}</td><td>{p.seller?.name}</td></>}
                  <td className="font-bold">{money(p.amount)}</td><td className="capitalize">{p.method}</td><td><StatusBadge value={p.status} /></td><td>{date(p.createdAt)}</td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
