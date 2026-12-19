"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch, useRequireUser, post } from "@/lib/hooks";
import { money } from "@/lib/format";
import { ErrorState, Field, Skeleton, Spinner } from "@/components/ui";

const ROLES = ["user", "seller"];

export default function Checkout() {
  const { id } = useParams();
  const { user, loading: authLoading } = useRequireUser(ROLES);
  const { data: listing, loading, error } = useFetch(() => api(`/listings/${id}`), [id]);
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, phone: f.phone || user.phone || "", address: f.address || user.address || "" }));
  }, [user]);

  if (authLoading || loading) return <div className="mx-auto max-w-4xl px-4 py-12"><Skeleton className="h-96" /></div>;
  if (error || !listing) return <div className="mx-auto max-w-xl px-4 py-16"><ErrorState message={error || "Listing not found"} /></div>;
  if (listing.status !== "active" || listing.sellerId === user.id) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold">This item cannot be bought</h1>
        <p className="mt-2 text-mute">It may already be sold, or it is your own listing.</p>
        <Link href="/listings" className="btn btn-primary mt-6">Browse other listings</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function pay(e) {
    e.preventDefault();
    const found = {
      name: form.name.trim().length < 2 ? "Enter the receiver's name" : "",
      phone: /^[0-9+\- ]{6,20}$/.test(form.phone.trim()) ? "" : "Enter a valid phone number",
      address: form.address.trim().length < 5 ? "Enter the full delivery address" : "",
      city: form.city.trim().length < 2 ? "Enter your city" : "",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      // Only the listing id and address are sent. The price is read from the database.
      const { data: order } = await post("/orders", { listingId: listing._id, shippingAddress: form });
      const { data } = await post("/payments/init", { orderId: order._id });
      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-extrabold">Checkout</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={pay} className="card space-y-4 p-6" noValidate>
          <h2 className="text-xl font-bold">Shipping details</h2>
          <Field label="Receiver name" error={errors.name}><input className="input" value={form.name} onChange={set("name")} /></Field>
          <Field label="Phone number" error={errors.phone}><input className="input" value={form.phone} onChange={set("phone")} /></Field>
          <Field label="Delivery address" error={errors.address}><textarea className="input min-h-24" value={form.address} onChange={set("address")} /></Field>
          <Field label="City" error={errors.city}><input className="input" value={form.city} onChange={set("city")} /></Field>
          <button className="btn btn-accent w-full !min-h-12" disabled={busy}>
            {busy ? <><Spinner className="size-4" /> Redirecting to payment</> : <><Lock size={17} /> Pay {money(listing.price)} securely</>}
          </button>
        </form>
        <aside className="card h-fit p-6">
          <h2 className="text-xl font-bold">Order summary</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={listing.images[0]} alt="" className="mt-4 aspect-[4/3] w-full rounded-xl border border-line object-cover" />
          <p className="mt-4 font-bold">{listing.title}</p>
          <p className="text-sm text-mute">Sold by {listing.seller?.businessName || listing.seller?.name}</p>
          <p className="mt-4 flex justify-between border-t border-line pt-4 text-lg font-extrabold"><span>Total</span><span>{money(listing.price)}</span></p>
          <p className="mt-3 text-xs text-mute">You will be taken to SSLCommerz to complete the payment. Your order is confirmed only after we verify it with the gateway.</p>
        </aside>
      </div>
    </div>
  );
}
