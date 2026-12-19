"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BadgeCheck, ListChecks, Wallet } from "lucide-react";
import { useUser } from "@/lib/hooks";

export default function BecomeSeller() {
  const router = useRouter();
  const { user, loading } = useUser();
  useEffect(() => {
    if (!loading && user) router.replace(user.role === "user" ? "/dashboard/user/become-seller" : `/dashboard/${user.role}`);
  }, [user, loading, router]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Sell on Bechedaw.com</h1>
      <p className="mt-4 max-w-2xl text-lg text-nil-800">Reach buyers who are searching for pre-owned goods right now. We check every seller and every listing, which is why buyers trust the marketplace.</p>
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {[[BadgeCheck, "Apply once", "Share your business name and a NID or document. An admin reviews it."], [ListChecks, "Post listings", "Add photos, a price and a condition. Moderators approve it before it goes live."], [Wallet, "Get paid online", "Buyers pay through the gateway and you ship once the order is confirmed."]].map(([Icon, t, d]) => (
          <li key={t} className="card p-6"><Icon className="text-nil-700" /><h2 className="mt-3 text-xl font-bold">{t}</h2><p className="mt-1 text-sm text-mute">{d}</p></li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/register?role=sell" className="btn btn-accent !min-h-12">Register as a seller</Link>
        <Link href="/login?next=/dashboard/user/become-seller" className="btn btn-outline !min-h-12">I already have an account</Link>
      </div>
    </div>
  );
}
