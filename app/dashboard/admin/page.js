"use client";

import { Users, Store, PackageSearch, ShoppingBag, Banknote } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { money } from "@/lib/format";
import { ErrorState } from "@/components/ui";
import { PageHeader, StatCard, MonthlyBars, MonthlyLine, Breakdown, HorizontalBars } from "@/components/dashboard/kit";

export default function AdminOverview() {
  const { data: d, loading, error, reload } = useFetch(() => api("/stats/admin"), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const sellers = (n) => d?.sellerStatuses.find((s) => s.name === n)?.count || 0;
  const listings = (n) => d?.listingStatus.find((s) => s.name === n)?.count || 0;
  const totalListings = d?.listingStatus.reduce((s, x) => s + x.count, 0);
  return (
    <>
      <PageHeader title="Platform overview" text="Live numbers from the database." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total users" value={d?.totalUsers} icon={Users} loading={loading} />
        <StatCard label="Sellers" sub={`${sellers("approved")} approved, ${sellers("pending")} pending`} value={d?.totalSellers} icon={Store} loading={loading} tone="bg-genda-100 text-[#8a5d00]" />
        <StatCard label="Listings" sub={`${listings("active")} active, ${listings("pending")} pending, ${listings("sold")} sold`} value={totalListings} icon={PackageSearch} loading={loading} tone="bg-sabuj-100 text-sabuj-600" />
        <StatCard label="Total orders" value={d?.totalOrders} icon={ShoppingBag} loading={loading} />
        <StatCard label="Total revenue" value={money(d?.revenue)} icon={Banknote} loading={loading} tone="bg-lal-100 text-lal-600" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <MonthlyBars title="New listings per month" data={d?.listingTrend} keys={[["count", "Listings"]]} loading={loading} />
        <MonthlyBars title="Orders per month" data={d?.orderTrend} keys={[["count", "Orders"]]} loading={loading} />
        <MonthlyLine title="Monthly revenue (paid orders)" data={d?.revenueTrend} dataKey="revenue" name="Revenue" loading={loading} />
        <Breakdown title="Listing status" data={d?.listingStatus} loading={loading} />
        <HorizontalBars title="Most popular categories" data={d?.categories} loading={loading} />
        <MonthlyBars title="Seller applications by month" data={d?.approvalTrend} keys={[["approved", "Approved"], ["rejected", "Rejected"], ["pending", "Pending"]]} loading={loading} />
      </div>
    </>
  );
}
