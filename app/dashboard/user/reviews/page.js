"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { date } from "@/lib/format";
import { EmptyState, ErrorState, Pagination, Skeleton, Stars } from "@/components/ui";
import { PageHeader } from "@/components/dashboard/kit";

export default function MyReviews() {
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => api("/reviews/my", { query: { page, limit: 8 } }), [page]);
  return (
    <>
      <PageHeader title="My reviews" text="You can review an order once it is delivered, one review per order." />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-48" /> : data.length === 0 ? (
        <EmptyState title="No reviews yet" text="After an order is delivered, you can rate the seller from your orders." action={<Link href="/dashboard/user/orders" className="btn btn-primary btn-sm">Go to orders</Link>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((r) => (
            <li key={r._id} className="card p-5"><Stars value={r.rating} /><p className="mt-2">{r.comment}</p><p className="mt-3 text-xs text-mute">{r.listing?.title} · {date(r.createdAt)}</p></li>
          ))}
        </ul>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </>
  );
}
