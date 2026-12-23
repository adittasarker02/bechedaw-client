"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, Star, Heart, Store, UserCog, PackageSearch, PlusSquare, Banknote, Receipt, Users, BadgeCheck,
  ListChecks, Tags, ClipboardList, CreditCard, MessageSquareWarning, Menu, X, Home, LogOut,
} from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/Logo";
import NotificationBell from "@/components/NotificationBell";
import { Avatar } from "@/components/Navbar";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import Backdrop from "@/components/Backdrop";

const NAV = {
  user: [
    ["/dashboard/user", "Overview", LayoutDashboard], ["/dashboard/user/orders", "My Orders", ShoppingBag],
    ["/dashboard/user/payments", "Payments", CreditCard], ["/dashboard/user/wishlist", "Wishlist", Heart],
    ["/dashboard/user/reviews", "My Reviews", Star], ["/dashboard/user/become-seller", "Become a Seller", Store],
    ["/dashboard/user/profile", "Profile", UserCog],
  ],
  seller: [
    ["/dashboard/seller", "Overview", LayoutDashboard], ["/dashboard/seller/listings", "My Listings", PackageSearch],
    ["/dashboard/seller/listings/create", "Create Listing", PlusSquare], ["/dashboard/seller/sales", "My Sales", Banknote],
    ["/dashboard/seller/payments", "Payments", CreditCard], ["/dashboard/seller/purchases", "My Purchases", ShoppingBag],
    ["/dashboard/seller/profile", "Profile", UserCog],
  ],
  admin: [
    ["/dashboard/admin", "Overview", LayoutDashboard], ["/dashboard/admin/users", "Users", Users],
    ["/dashboard/admin/sellers", "Sellers", BadgeCheck], ["/dashboard/admin/listings", "Listings", ListChecks],
    ["/dashboard/admin/categories", "Categories", Tags], ["/dashboard/admin/orders", "Orders", ClipboardList],
    ["/dashboard/admin/transactions", "Transactions", Receipt], ["/dashboard/admin/reviews", "Reviews", MessageSquareWarning],
  ],
};

export default function DashboardShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const items = NAV[user.role];
  const active = (href) => (pathname === href || (href !== `/dashboard/${user.role}` && pathname.startsWith(`${href}/`) && !items.some(([h]) => h !== href && h.startsWith(`${href}/`) && pathname.startsWith(h))));

  const logout = async () => {
    await authClient.signOut();
    clearToken();
    toast.success("You have been logged out");
    router.push("/");
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-nil-950 text-nil-100">
      <div className="flex h-16 items-center border-b border-nil-100/10 px-5"><Logo light /></div>
      <p className="px-5 pb-1 pt-5 text-sm font-semibold capitalize text-genda-500">{user.role} area</p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {items.map(([href, label, Icon]) => (
          <Link key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${active(href) ? "arrow-active bg-genda-500 text-nil-950" : "hover:bg-nil-800"}`}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>
      <div className="space-y-1 border-t border-nil-100/10 p-3">
        <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-nil-800"><Home size={18} /> Back to site</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-nil-800"><LogOut size={18} /> Logout</button>
      </div>
    </div>
  );

  return (
    <div className="isolate min-h-screen bg-paper lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-nil-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b-2 border-nil-950 bg-paper/95 px-4 backdrop-blur sm:px-6">
          <button className="btn btn-ghost !px-2.5 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle sidebar">{open ? <X /> : <Menu />}</button>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <div className="flex items-center gap-3 border-l border-line pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold leading-tight">{user.name}</p>
                <p className="text-xs capitalize text-mute">{user.role}</p>
              </div>
              <Avatar user={user} />
            </div>
          </div>
        </header>
        <main className="relative p-4 sm:p-6 lg:p-8">
          {pathname === "/dashboard/seller" && <Backdrop src="/bg/seller.webp" wash="rgba(244,246,249,0.3)" className="lg:left-64" />}
          {pathname === "/dashboard/admin" && <Backdrop src="/bg/admin-bg.svg" wash="rgba(244,246,249,0)" className="lg:left-64" />}
          {children}
        </main>
      </div>
    </div>
  );
}
