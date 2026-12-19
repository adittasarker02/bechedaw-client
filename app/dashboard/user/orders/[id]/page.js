"use client";

import { OrderDetail } from "@/components/dashboard/OrderViews";
import { useUser } from "@/lib/hooks";

export default function Page() {
  const { user } = useUser();
  return <OrderDetail back={user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} />;
}
