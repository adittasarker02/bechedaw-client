"use client";

import { OrdersTable } from "@/components/dashboard/OrderViews";

export default function Orders() {
  return <OrdersTable mode="purchases" base="/dashboard/user/orders" title="My orders" text="Track every purchase and confirm delivery when it arrives." />;
}
