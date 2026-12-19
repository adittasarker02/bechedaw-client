import Link from "next/link";
import { MapPin } from "lucide-react";
import { money, CONDITIONS } from "@/lib/format";
import { Skeleton } from "./ui";

const conditionStyle = { new: "stamp-green", "like-new": "stamp-green", used: "stamp-amber", refurbished: "stamp-blue" };

export default function ListingCard({ listing }) {
  return (
    <article className="tag listing-card flex h-full flex-col">
      <span className="tag-hole" />
      <div className="relative">
        <Link href={`/listings/${listing._id}`} className="block aspect-[4/3] overflow-hidden border-b-2 border-nil-950 bg-nil-50" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={listing.images?.[0]} alt="" loading="lazy" className="size-full object-cover" />
        </Link>
        <span className="price-stub translate-y-1/2">{money(listing.price)}</span>
        <span className={`stamp ${conditionStyle[listing.condition]} absolute left-3 top-3`}>{CONDITIONS[listing.condition]}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-8">
        <span className="truncate text-xs font-semibold text-mute">{listing.category?.name}</span>
        <h3 className="line-clamp-1 text-lg font-bold leading-snug"><Link href={`/listings/${listing._id}`} className="hover:underline">{listing.title}</Link></h3>
        <p className="line-clamp-2 min-h-10 text-sm text-mute">{listing.description}</p>
        <p className="mb-2 flex items-center gap-1 text-sm text-mute"><MapPin size={14} /> {listing.location}</p>
        <Link href={`/listings/${listing._id}`} className="btn btn-primary btn-sm mt-auto w-full">View details</Link>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="tag" aria-hidden="true">
      <Skeleton className="aspect-[4/3] w-full !rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-1/3" /><Skeleton className="h-6 w-4/5" /><Skeleton className="h-10 w-full" /><Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

export function ListingGrid({ items, loading, count = 8, className = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" }) {
  return (
    <div className={className}>
      {loading ? Array.from({ length: count }, (_, i) => <ListingCardSkeleton key={i} />) : items.map((l) => <ListingCard key={l._id} listing={l} />)}
    </div>
  );
}
