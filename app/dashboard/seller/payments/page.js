"use client";

import { PaymentHistory } from "@/components/dashboard/OrderViews";

export default function Page() {
  return <PaymentHistory endpoint="/payments/sales" showParties title="Payments received" text="Payments for orders on your listings." />;
}
