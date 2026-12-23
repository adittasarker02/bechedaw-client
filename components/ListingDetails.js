"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Heart, MapPin, Eye, ShieldCheck, Store } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useFetch, useUser, post } from "@/lib/hooks";
import { money, CONDITIONS, date } from "@/lib/format";
import { ErrorState, Skeleton, Stars, StatusBadge, Spinner } from "./ui";
import { ListingGrid } from "./ListingCard";
import Backdrop from "./Backdrop";

export default function ListingDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState(false);
  const { data: l, loading, error, reload } = useFetch(() => api(`/listings/${id}`), [id, user?.id]);
  const saved = useFetch(() => (user && user.role !== "admin" ? api("/users/wishlist") : Promise.resolve({ data: [] })), [user?.id]);

  if (error) return <div className="mx-auto max-w-3xl px-4 py-20"><ErrorState message={error} onRetry={reload} /><Link href="/listings" className="btn btn-primary mt-6">Back to listings</Link></div>;
  if (loading || !l) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3]" />
        <div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-8 w-1/3" /><Skeleton className="h-40" /></div>
      </div>
    );
  }

  const isOwner = user && l.sellerId === user.id;
  const isSaved = saved.data?.some((s) => s._id === l._id);
  const canBuy = l.status === "active" && !isOwner && user?.role !== "admin";

  const buy = () => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(`/listings/${l._id}`)}`);
    router.push(`/checkout/${l._id}`);
  };
  const toggleSave = async () => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(`/listings/${l._id}`)}`);
    setSaving(true);
    try {
      const { data } = await post(`/users/wishlist/${l._id}`);
      toast.success(data.saved ? "Saved to your wishlist" : "Removed from your wishlist");
      saved.reload();
    } catch (e) {
      toast.error(e.message);
    } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Backdrop src="/bg/details.webp" wash="rgba(255,255,255,0.1)" />
      <nav className="mb-6 w-fit rounded-full bg-white/85 px-4 py-1.5 text-sm text-mute" aria-label="Breadcrumb" aria-label="Breadcrumb">
        <Link href="/listings" className="hover:underline">Listings</Link> / <Link href={`/categories/${l.categoryId}`} className="hover:underline">{l.category?.name}</Link>
      </nav>
      <div className="grid gap-10 rounded-3xl border-2 border-nil-950 bg-white/90 p-5 shadow-[6px_6px_0_#f2ae1c] backdrop-blur-[2px] sm:p-8 lg:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={l.images[active]} alt={l.title} className="aspect-[4/3] w-full rounded-2xl border-2 border-nil-950 object-cover" />
          {l.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {l.images.map((src, i) => (
                <button key={i} onClick={() => setActive(i)} className={`overflow-hidden rounded-xl border-2 ${i === active ? "border-nil-950" : "border-line"}`} aria-label={`Show image ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-blue">{l.category?.name}</span>
            <span className="badge badge-yellow">{CONDITIONS[l.condition]}</span>
            {l.status !== "active" && <StatusBadge value={l.status} />}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{l.title}</h1>
          <p className="font-display mt-3 text-4xl font-extrabold">{money(l.price)}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-mute">
            <span className="flex items-center gap-1"><MapPin size={15} /> {l.location}</span>
            <span className="flex items-center gap-1"><Eye size={15} /> {l.views} views</span>
            <span>Listed {date(l.createdAt)}</span>
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {canBuy ? <button className="btn btn-accent !min-h-12 !px-8" onClick={buy}>Buy Now</button>
              : <span className="badge badge-gray !px-4 !py-3 !text-sm">{isOwner ? "This is your listing" : l.status === "sold" ? "Sold" : "Not available"}</span>}
            {user?.role !== "admin" && !isOwner && (
              <button className="btn btn-outline !min-h-12" onClick={toggleSave} disabled={saving} aria-pressed={isSaved}>
                {saving ? <Spinner className="size-4" /> : <Heart size={18} className={isSaved ? "fill-lal-600 text-lal-600" : ""} />} {isSaved ? "Saved" : "Save for later"}
              </button>
            )}
          </div>

          <div className="card mt-8 flex items-center gap-4 p-4">
            <span className="grid size-12 place-items-center rounded-full bg-nil-900 text-genda-500"><Store size={22} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{l.seller?.businessName || l.seller?.name}</p>
              <p className="flex items-center gap-2 text-sm text-mute">
                <Stars value={l.sellerRating.average} size={14} /> {l.sellerRating.count ? `${l.sellerRating.average.toFixed(1)} (${l.sellerRating.count} reviews)` : "No reviews yet"}
              </p>
            </div>
            <span className="badge badge-green"><ShieldCheck size={14} /> Verified</span>
          </div>

          <h2 className="mt-8 text-xl font-bold">About this item</h2>
          <p className="mt-2 whitespace-pre-line text-nil-800">{l.description}</p>
        </div>
      </div>

      {l.related?.length > 0 && (
        <section className="mt-14 rounded-3xl border-2 border-nil-950 bg-white/90 p-5 sm:p-8">
          <h2 className="mb-6 text-2xl font-extrabold">More in {l.category?.name}</h2>
          <ListingGrid items={l.related} count={4} />
        </section>
      )}
    </div>
  );
}
