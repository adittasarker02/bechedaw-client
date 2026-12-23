"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { money } from "@/lib/format";
import { Skeleton } from "@/components/ui";

const TILT = [-4, 2, -2];
const DROP = [0, 28, 8];

function HangingTag({ listing, index }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="relative origin-top"
      initial={reduce ? false : { opacity: 0, y: -60, rotate: TILT[index] * 3 }}
      animate={{ opacity: 1, y: 0, rotate: TILT[index] }}
      transition={{ type: "spring", stiffness: 60, damping: 8, delay: 0.25 + index * 0.18 }}
      style={{ marginTop: DROP[index] }}
    >
      <span className="absolute -top-9 left-1/2 h-10 w-0.5 -translate-x-1/2 bg-nil-950" aria-hidden="true" />
      <Link href={`/listings/${listing._id}`} className="tag block w-[7.2rem] bg-white shadow-[5px_5px_0_#f2ae1c] sm:w-52">
        <span className="tag-hole" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={listing.images[0]} alt={listing.title} className="aspect-[4/3] w-full border-b-2 border-nil-950 object-cover" />
        <span className="block p-3">
          <span className="line-clamp-1 text-sm font-bold">{listing.title}</span>
          <span className="font-display text-xl font-extrabold">{money(listing.price)}</span>
        </span>
      </Link>
    </motion.div>
  );
}

export default function Hero() {
  const { data, loading } = useFetch(() => api("/listings/featured", { auth: false }), []);
  const tags = (data || []).slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-genda-100 bg-cover bg-center" style={{ backgroundImage: "url(/bg/hero-doodles.svg)" }}>
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div className="min-w-0">
          <p className="stamp stamp-green mb-6 !text-xs"><ShieldCheck size={15} /> Every seller is verified</p>
          <h1 className="text-5xl font-extrabold sm:text-7xl xl:text-[5.5rem]">
            What you no longer need, someone nearby does.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-nil-800">
            Bechedaw.com is a community marketplace for pre-owned goods. Listings are checked before they go live, payments are secure, and sellers earn reviews you can trust.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/become-seller" className="btn btn-accent !min-h-12 !px-6">Start Selling</Link>
            <Link href="/listings" className="btn btn-outline !min-h-12 !px-6">Explore Listings <ArrowRight size={18} /></Link>
          </div>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-lg pt-8" aria-label="Featured listings">
          <span className="absolute inset-x-0 top-8 h-0.5 bg-nil-950" aria-hidden="true" />
          <div className="flex items-start justify-center gap-4 sm:gap-6">
            {loading
              ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-56 w-[7.2rem] sm:w-52" style={{ marginTop: DROP[i] }} />)
              : tags.map((l, i) => <HangingTag key={l._id} listing={l} index={i} />)}
          </div>
          <svg viewBox="0 0 120 120" className="spin-slow absolute -bottom-40 left-10 hidden size-28 text-nil-900 sm:block" aria-hidden="true">
            <defs><path id="ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
            <circle cx="60" cy="60" r="56" fill="#fdf0cb" stroke="currentColor" strokeWidth="3" />
            <circle cx="60" cy="60" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
            <text fontSize="10" fontWeight="800" fill="currentColor"><textPath href="#ring" textLength="270" lengthAdjust="spacing">VERIFIED SELLERS · MODERATED LISTINGS · </textPath></text>
            <path d="M46 61l10 10 20-22" fill="none" stroke="#17795a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {!loading && tags.length === 0 && <p className="text-center text-mute">Featured items will hang here.</p>}
        </div>
      </div>
      <div className="bunting" aria-hidden="true" />
    </section>
  );
}
