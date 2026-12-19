"use client";

import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { CategoryCard } from "@/components/home/PopularCategories";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui";

export default function CategoriesPage() {
  const { data, loading, error, reload } = useFetch(() => api("/categories", { auth: false }), []);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-extrabold">Categories</h1>
      <p className="mt-2 max-w-2xl text-mute">Pick a category to see everything that is currently for sale.</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {error ? <div className="col-span-full"><ErrorState message={error} onRetry={reload} /></div>
          : loading ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-64" />)
          : data.length === 0 ? <div className="col-span-full"><EmptyState title="No categories yet" /></div>
          : data.map((c) => <CategoryCard key={c._id} category={c} />)}
      </div>
    </div>
  );
}
