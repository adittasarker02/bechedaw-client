"use client";

import { PaymentHistory } from "@/components/dashboard/OrderViews";

export default function Page() {
  return <PaymentHistory endpoint="/payments/admin" showParties title="Transactions" text="All payment transactions and platform revenue." />;
}
