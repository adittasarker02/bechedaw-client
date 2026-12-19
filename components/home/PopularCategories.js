"use client";

import Link from "next/link";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { SectionHeading, Skeleton, ErrorState } from "@/components/ui";

export function CategoryCard({ category }) {
  return (
    <Link href={`/categories/${category._id}`} className="tag listing-card group flex h-full flex-col">
      <span className="tag-hole" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={category.image} alt="" loading="lazy" className="aspect-[4/3] w-full border-b-2 border-nil-950 object-cover" />
      <span className="flex flex-1 flex-col justify-between gap-1 p-4">
        <span className="text-lg font-bold group-hover:underline">{category.name}</span>
        <span className="text-sm text-mute">{category.listingCount} {category.listingCount === 1 ? "item" : "items"} for sale</span>
      </span>
    </Link>
  );
}

export default function PopularCategories() {
  const { data, loading, error, reload } = useFetch(() => api("/categories", { auth: false }), []);
  const top = (data || []).slice().sort((a, b) => b.listingCount - a.listingCount).slice(0, 6);
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading title="Popular categories" text="Start from what you need and narrow down from there." action={<Link href="/categories" className="btn btn-outline btn-sm">All categories</Link>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-64" />) : top.map((c) => <CategoryCard key={c._id} category={c} />)}
        </div>
      )}
    </section>
  );
}
