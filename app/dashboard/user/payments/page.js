"use client";

import { PaymentHistory } from "@/components/dashboard/OrderViews";

export default function Page() {
  return <PaymentHistory endpoint="/payments/my" title="Payment history" text="Every payment attempt for your orders." />;
}
