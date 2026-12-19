"use client";

import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useFetch, post } from "@/lib/hooks";
import { ListingGrid } from "@/components/ListingCard";
import { EmptyState, ErrorState } from "@/components/ui";
import { PageHeader } from "@/components/dashboard/kit";

export default function Wishlist() {
  const { data, loading, error, reload } = useFetch(() => api("/users/wishlist"), []);
  const remove = async (id) => {
    try { await post(`/users/wishlist/${id}`); toast.success("Removed from your wishlist"); reload(); } catch (e) { toast.error(e.message); }
  };
  return (
    <>
      <PageHeader title="Wishlist" text="Items you saved. We tell you if a price drops." />
      {error ? <ErrorState message={error} onRetry={reload} /> : !loading && data.length === 0 ? (
        <EmptyState title="Nothing saved yet" text="Tap Save for later on any listing." action={<Link href="/listings" className="btn btn-primary btn-sm">Browse listings</Link>} />
      ) : (
        <div className="space-y-4">
          <ListingGrid items={data || []} loading={loading} count={4} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" />
          {!loading && <div className="flex flex-wrap gap-2">{data.map((l) => <button key={l._id} className="btn btn-outline btn-sm" onClick={() => remove(l._id)}>Remove {l.title.slice(0, 24)}</button>)}</div>}
        </div>
      )}
    </>
  );
}
