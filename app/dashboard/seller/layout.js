"use client";

import Link from "next/link";
import { Hourglass, XCircle } from "lucide-react";
import { useUser } from "@/lib/hooks";

export default function SellerLayout({ children }) {
  const { user } = useUser();
  if (user?.sellerStatus === "approved") return children;
  const rejected = user?.sellerStatus === "rejected";
  return (
    <div className="card mx-auto mt-10 max-w-xl p-10 text-center">
      {rejected ? <XCircle size={52} className="mx-auto text-lal-600" /> : <Hourglass size={52} className="mx-auto text-genda-500" />}
      <h1 className="mt-4 text-3xl font-extrabold">{rejected ? "Seller access was not granted" : "Your seller account is under review"}</h1>
      <p className="mt-3 text-mute">
        {rejected ? "An admin declined this application. You can still buy on Bechedaw.com and apply again with updated details." : "An admin is checking your details. You will get a notification as soon as you are approved. Until then, you can browse and buy like any other member."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/listings" className="btn btn-primary">Browse listings</Link>
        {rejected && <Link href="/dashboard/user/become-seller" className="btn btn-outline">Apply again</Link>}
      </div>
    </div>
  );
}
