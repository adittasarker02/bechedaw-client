"use client";

import { PackageSearch, ShoppingBag, Banknote, Truck, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { money } from "@/lib/format";
import { ErrorState } from "@/components/ui";
import { PageHeader, StatCard, MonthlyBars, MonthlyLine, Breakdown, HorizontalBars } from "@/components/dashboard/kit";
import { RecentOrders } from "@/components/dashboard/OverviewKit";

export default function SellerOverview() {
  const { data, loading, error, reload } = useFetch(() => api("/stats/seller"), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const count = (name) => data?.listingStatus.find((s) => s.name === name)?.count || 0;
  return (
    <>
      <PageHeader title="Seller overview" text="How your shop is doing." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Listings" sub={`${count("active")} active, ${count("pending")} pending, ${count("sold")} sold`} value={data?.totalListings} icon={PackageSearch} loading={loading} />
        <StatCard label="Orders received" value={data?.totalOrders} icon={ShoppingBag} loading={loading} />
        <StatCard label="Sales revenue" value={money(data?.revenue)} icon={Banknote} loading={loading} tone="bg-sabuj-100 text-sabuj-600" />
        <StatCard label="Pending shipments" value={data?.pendingShipments} icon={Truck} loading={loading} tone="bg-genda-100 text-[#8a5d00]" />
        <StatCard label="Rating" sub={`${data?.rating.count || 0} reviews`} value={data ? (data.rating.average || 0).toFixed(1) : ""} icon={Star} loading={loading} tone="bg-lal-100 text-lal-600" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <MonthlyLine title="Monthly revenue" data={data?.orderTrend} dataKey="revenue" name="Revenue" loading={loading} />
        <MonthlyBars title="Monthly orders" data={data?.orderTrend} keys={[["count", "Orders"]]} loading={loading} />
        <Breakdown title="Listing status" data={data?.listingStatus} loading={loading} />
        <HorizontalBars title="Your listings by category" data={data?.categories} loading={loading} />
      </div>
      <div className="mt-6"><RecentOrders orders={data?.recentOrders} loading={loading} href="/dashboard/seller/sales" mode="sell" /></div>
    </>
  );
}
