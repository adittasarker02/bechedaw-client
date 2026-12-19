"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch, del } from "@/lib/hooks";
import { date } from "@/lib/format";
import { EmptyState, ErrorState, Pagination, Stars, TableSkeleton } from "@/components/ui";
import { PageHeader, Toolbar } from "@/components/dashboard/kit";
import { useConfirmAction } from "@/components/dashboard/AdminKit";

export default function ManageReviews() {
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const { data, meta, loading, error, reload } = useFetch(() => api("/reviews/admin", { query: { page, rating, limit: 10 } }), [page, rating]);
  const { ask, dialog } = useConfirmAction(reload);
  return (
    <>
      <PageHeader title="Manage reviews" text="Remove reviews that are abusive or fraudulent." />
      <Toolbar>
        <select className="input !w-auto" value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }} aria-label="Filter by rating"><option value="">All ratings</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
      </Toolbar>
      {error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="card table-wrap">
          {loading ? <TableSkeleton /> : data.length === 0 ? <div className="p-6"><EmptyState title="No reviews found" /></div> : (
            <table className="table">
              <thead><tr><th>Reviewer</th><th>Item</th><th>Rating</th><th>Comment</th><th>Date</th><th>Action</th></tr></thead>
              <tbody>{data.map((r) => (
                <tr key={r._id}>
                  <td className="font-semibold">{r.reviewer?.name}</td><td className="max-w-48"><span className="line-clamp-1">{r.listing?.title}</span></td><td><Stars value={r.rating} size={14} /></td>
                  <td className="max-w-72"><span className="line-clamp-2">{r.comment}</span></td><td>{date(r.createdAt)}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => ask({ title: "Remove this review?", message: "It disappears from the seller's rating.", danger: true, label: "Remove", success: "Review removed", run: () => del(`/reviews/${r._id}`) })}><Trash2 size={14} /> Remove</button></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
      {dialog}
    </>
  );
}
