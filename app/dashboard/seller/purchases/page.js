"use client";

import { OrdersTable } from "@/components/dashboard/OrderViews";

export default function Page() {
  return <OrdersTable mode="purchases" base="/dashboard/user/orders" title="My purchases" text="Things you bought as a buyer." />;
}
