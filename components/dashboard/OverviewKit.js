"use client";

import Link from "next/link";
import { StatusBadge, EmptyState } from "@/components/ui";
import { money, date } from "@/lib/format";

export function RecentOrders({ orders, loading, href, mode = "buy" }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Recent orders</h2>{href && <Link href={href} className="text-sm font-bold underline">View all</Link>}</div>
      {loading ? <div className="skeleton h-40" /> : !orders?.length ? <EmptyState title="No orders yet" text={mode === "buy" ? "Your purchases will appear here." : "Paid orders will appear here."} /> : (
        <ul className="divide-y divide-line">
          {orders.map((o) => (
            <li key={o._id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="truncate font-semibold">{o.listingTitle}</p><p className="text-xs text-mute">{date(o.createdAt)}</p></div>
              <div className="flex shrink-0 items-center gap-3"><span className="font-bold">{money(o.amount)}</span><StatusBadge value={o.status} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
