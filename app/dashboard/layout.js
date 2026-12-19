"use client";

import { usePathname } from "next/navigation";
import { useRequireUser } from "@/lib/hooks";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Spinner } from "@/components/ui";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const area = pathname.split("/")[2];
  // Sellers are also buyers, so they may open a purchase from the shared order page.
  const shared = /^\/dashboard\/user\/orders\/[^/]+$/.test(pathname);
  const roles = !area ? undefined : shared ? ["user", "seller"] : ["admin", "user", "seller"].filter((r) => r === area);
  const { user, loading } = useRequireUser(roles);

  if (loading || !user) {
    return <div className="grid min-h-screen place-items-center bg-paper"><Spinner className="size-9 text-nil-700" /></div>;
  }
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
