"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/hooks";
import { Spinner } from "@/components/ui";

export default function DashboardIndex() {
  const router = useRouter();
  const { user, loading } = useUser();
  useEffect(() => {
    if (loading) return;
    router.replace(user ? `/dashboard/${user.role}` : "/login?next=/dashboard");
  }, [user, loading, router]);
  return <div className="grid min-h-screen place-items-center"><Spinner className="size-8" /></div>;
}
