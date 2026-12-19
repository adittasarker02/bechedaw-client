"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

function Result() {
  const { result } = useParams();
  const orderId = useSearchParams().get("orderId");
  const success = result === "success";
  const title = success ? "Payment successful" : result === "cancel" ? "Payment cancelled" : "Payment failed";

  useEffect(() => { (success ? toast.success : toast.error)(title); }, [success, title]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      {success ? <CheckCircle2 size={64} className="text-sabuj-600" /> : <XCircle size={64} className="text-lal-600" />}
      <h1 className="mt-5 text-4xl font-extrabold">{title}</h1>
      <p className="mt-3 text-mute">
        {success ? "The seller has been notified and will ship your item. Track it from your orders." : "No money was taken for this attempt. You can try again from your orders."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className="btn btn-primary">View order</Link>
        <Link href="/listings" className="btn btn-outline">Keep browsing</Link>
      </div>
    </div>
  );
}

export default function PaymentResult() {
  return <Suspense><Result /></Suspense>;
}
