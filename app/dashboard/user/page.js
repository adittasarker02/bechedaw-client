"use client";

import { ShoppingBag, Wallet, Heart, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { money, date } from "@/lib/format";
import { ErrorState, Stars } from "@/components/ui";
import { PageHeader, StatCard, MonthlyBars, Breakdown } from "@/components/dashboard/kit";
import { RecentOrders } from "@/components/dashboard/OverviewKit";

export default function UserOverview() {
  const { data, loading, error, reload } = useFetch(() => api("/stats/user"), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Your overview" text="Orders, spending and saved items at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={data?.totalOrders} icon={ShoppingBag} loading={loading} />
        <StatCard label="Total spent" value={money(data?.spent)} icon={Wallet} loading={loading} tone="bg-genda-100 text-[#8a5d00]" />
        <StatCard label="Wishlist" value={data?.wishlistCount} icon={Heart} loading={loading} tone="bg-lal-100 text-lal-600" />
        <StatCard label="Reviews written" value={data?.recentReviews?.length ?? 0} icon={Star} loading={loading} tone="bg-sabuj-100 text-sabuj-600" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <MonthlyBars title="Orders per month" data={data?.orderTrend} keys={[["count", "Orders"]]} loading={loading} />
        <Breakdown title="Orders by status" data={data?.orderStatus} loading={loading} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <RecentOrders orders={data?.recentOrders} loading={loading} href="/dashboard/user/orders" />
        <section className="card p-5">
          <h2 className="mb-4 text-lg font-bold">Recent reviews</h2>
          {!data?.recentReviews?.length ? <p className="text-sm text-mute">{loading ? "Loading" : "You have not reviewed an order yet."}</p> : (
            <ul className="space-y-4">{data.recentReviews.map((r) => <li key={r._id}><Stars value={r.rating} size={14} /><p className="mt-1 text-sm">{r.comment}</p><p className="text-xs text-mute">{date(r.createdAt)}</p></li>)}</ul>
          )}
        </section>
      </div>
    </>
  );
}
