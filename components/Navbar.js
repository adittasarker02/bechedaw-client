"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, X, LayoutDashboard, PackageSearch, ShoppingBag, Settings, LogOut, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";
import { authClient } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { useUser } from "@/lib/hooks";

const links = [
  ["/", "Home"],
  ["/listings", "Browse Listings"],
  ["/categories", "Categories"],
  ["/about", "About Us"],
  ["/contact", "Contact"],
];

export function Avatar({ user, size = 36 }) {
  return user?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.image} alt="" width={size} height={size} className="rounded-full border-2 border-nil-950 object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid place-items-center rounded-full border-2 border-nil-950 bg-genda-500 font-bold" style={{ width: size, height: size }}>
      {user?.name?.[0]?.toUpperCase() || "?"}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useUser();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const menuRef = useRef(null);

  useEffect(() => { setMobile(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const search = (e) => {
    e.preventDefault();
    router.push(`/listings${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ""}`);
    setMobile(false);
  };

  const logout = async () => {
    await authClient.signOut();
    clearToken();
    toast.success("You have been logged out");
    router.push("/");
  };

  const dashboard = user ? `/dashboard/${user.role}` : "/login";
  const approvedSeller = user?.role === "seller" && user.sellerStatus === "approved";

  const searchBox = (
    <form onSubmit={search} role="search" className="relative w-full">
      <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute" />
      <input className="input !min-h-10 !rounded-full !pl-10" placeholder="Search phones, sofas, bikes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search listings" />
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-nil-950 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Main">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold hover:bg-nil-100 ${pathname === href ? "bg-nil-100 text-nil-900" : "text-nil-800"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden w-full max-w-[13rem] lg:block 2xl:max-w-xs">{searchBox}</div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {loading ? (
            <span className="skeleton size-9 !rounded-full" />
          ) : user ? (
            <>
              <NotificationBell />
              <div className="relative" ref={menuRef}>
                <button className="flex items-center gap-1.5 rounded-full p-0.5 pr-2 hover:bg-nil-100" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Account menu">
                  <Avatar user={user} /> <ChevronDown size={16} />
                </button>
                {menu && (
                  <div className="card absolute right-0 z-50 mt-2 w-60 overflow-hidden py-2 shadow-xl">
                    <div className="border-b border-line px-4 pb-3">
                      <p className="truncate font-bold">{user.name}</p>
                      <p className="truncate text-xs text-mute capitalize">{user.role}</p>
                    </div>
                    <MenuLink href={dashboard} icon={LayoutDashboard}>Dashboard</MenuLink>
                    {approvedSeller && <MenuLink href="/dashboard/seller/listings" icon={PackageSearch}>My Listings</MenuLink>}
                    {user.role !== "admin" && (
                      <MenuLink href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} icon={ShoppingBag}>My Orders</MenuLink>
                    )}
                    {user.role !== "admin" && <MenuLink href={`/dashboard/${user.role}/profile`} icon={Settings}>Profile Settings</MenuLink>}
                    <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-lal-600 hover:bg-lal-100">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
          <button className="btn btn-ghost !px-2.5 xl:hidden" onClick={() => setMobile(!mobile)} aria-label="Toggle menu" aria-expanded={mobile}>
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobile && (
        <div className="border-t border-line bg-paper px-4 pb-5 pt-3 xl:hidden">
          <div className="mb-3 lg:hidden">{searchBox}</div>
          <nav className="grid gap-1" aria-label="Mobile">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="rounded-lg px-3 py-2.5 font-semibold hover:bg-nil-100">{label}</Link>
            ))}
          </nav>
          {!user && !loading && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:hidden">
              <Link href="/login" className="btn btn-outline">Login</Link>
              <Link href="/register" className="btn btn-primary">Register</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon: Icon, children }) {
  return (
    <Link href={href} className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold hover:bg-nil-50">
      <Icon size={16} /> {children}
    </Link>
  );
}
