"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { ListingGrid } from "@/components/ListingCard";
import { EmptyState, ErrorState, SectionHeading } from "@/components/ui";

export default function FeaturedListings() {
  const { data, loading, error, reload } = useFetch(() => api("/listings/featured", { auth: false }), []);
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        title="Featured listings"
        text="Hand-picked by our moderators. Every item has passed review."
        action={<Link href="/listings" className="btn btn-outline btn-sm">See all listings <ArrowRight size={16} /></Link>}
      />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !loading && data.length === 0 ? (
        <EmptyState title="No featured listings yet" text="Check back soon, or browse everything that is for sale." action={<Link href="/listings" className="btn btn-primary btn-sm">Browse listings</Link>} />
      ) : (
        <ListingGrid items={data} loading={loading} />
      )}
    </section>
  );
}
