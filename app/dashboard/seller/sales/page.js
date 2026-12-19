"use client";

import { OrdersTable } from "@/components/dashboard/OrderViews";

export default function Page() {
  return <OrdersTable mode="sales" title="My sales" text="Orders paid for your listings. Ship them and mark them delivered." />;
}
