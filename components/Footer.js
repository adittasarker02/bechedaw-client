"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import Logo from "./Logo";
import { XIcon, FacebookIcon, InstagramIcon, YoutubeIcon } from "./Social";

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email address");
    toast.success("You are subscribed. Watch your inbox for new listings.");
    setEmail("");
  };
  const social = [[XIcon, "X"], [FacebookIcon, "Facebook"], [InstagramIcon, "Instagram"], [YoutubeIcon, "YouTube"]];

  return (
    <footer className="relative mt-28 bg-nil-950 text-nil-100">
      <div className="bunting absolute inset-x-0 -top-9" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm text-nil-100/75">
            A verified community marketplace where Bangladesh buys and sells pre-owned goods with moderated listings and secure payments.
          </p>
          <div className="flex gap-3">
            {social.map(([Icon, name]) => (
              <a key={name} href="#" aria-label={name} className="grid size-10 place-items-center rounded-full border border-nil-100/30 hover:border-genda-500 hover:text-genda-500">
                <Icon className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-bold text-white">Explore</h3>
          <ul className="space-y-2 text-sm">
            {[["/listings", "Browse Listings"], ["/categories", "Categories"], ["/become-seller", "Become a Seller"], ["/register", "Create account"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-genda-500">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-bold text-white">Company</h3>
          <ul className="space-y-2 text-sm">
            {[["/about", "About Us"], ["/contact", "Contact"], ["/terms", "Terms and Conditions"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-genda-500">{l}</Link></li>
            ))}
          </ul>
          <ul className="mt-5 space-y-2 text-sm text-nil-100/80">
            <li className="flex items-center gap-2"><MapPin size={15} /> House 14, Road 7, Dhanmondi, Dhaka</li>
            <li className="flex items-center gap-2"><Phone size={15} /> +880 1700 000000</li>
            <li className="flex items-center gap-2"><Mail size={15} /> hello@bechedaw.com</li>
          </ul>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-bold text-white">New listings in your inbox</h3>
          <form onSubmit={subscribe} className="flex gap-2">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email address" className="input !border-nil-100/30 !bg-nil-900 !text-white placeholder:text-nil-100/50" />
            <button className="btn btn-accent" type="submit">Subscribe</button>
          </form>
          <p className="mt-3 text-xs text-nil-100/60">One email a week. Unsubscribe any time.</p>
        </div>
      </div>
      <div className="border-t border-nil-100/15 py-5 text-center text-sm text-nil-100/70">
        © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </div>
    </footer>
  );
}
