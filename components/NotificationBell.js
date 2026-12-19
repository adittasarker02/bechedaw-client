"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime } from "@/lib/format";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const box = useRef(null);

  const load = () =>
    api("/notifications").then((r) => { setItems(r.data); setUnread(r.unread); }).catch(() => {});

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => { clearInterval(timer); document.removeEventListener("mousedown", close); };
  }, []);

  const toggle = () => {
    setOpen(!open);
    if (!open && unread) api("/notifications/read-all", { method: "PATCH" }).then(() => setUnread(0)).catch(() => {});
  };

  return (
    <div className="relative" ref={box}>
      <button className="btn btn-ghost relative !px-2.5" onClick={toggle} aria-label={`Notifications, ${unread} unread`}>
        <Bell size={20} />
        {unread > 0 && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-lal-600 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="card absolute right-0 z-50 mt-2 w-80 max-w-[90vw] overflow-hidden shadow-xl">
          <p className="border-b border-line px-4 py-3 font-bold">Notifications</p>
          <ul className="max-h-80 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-6 text-center text-sm text-mute">Nothing new yet.</li>}
            {items.map((n) => (
              <li key={n._id} className="border-b border-line last:border-0">
                <Link href={n.link || "/dashboard"} onClick={() => setOpen(false)} className="block px-4 py-3 hover:bg-nil-50">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="line-clamp-1 text-xs text-mute">{n.message}</p>
                  <p className="mt-1 text-[11px] text-mute">{dateTime(n.createdAt)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
