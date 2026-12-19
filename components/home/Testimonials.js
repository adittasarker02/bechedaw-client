"use client";

import { api } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { Stars, SectionHeading } from "@/components/ui";
import { Avatar } from "@/components/Navbar";

export default function Testimonials() {
  const { data } = useFetch(() => api("/reviews/testimonials", { auth: false }), []);
  if (!data?.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading title="What buyers say" text="Real reviews from completed orders." />
      <div className="grid gap-6 md:grid-cols-3">
        {data.map((r) => (
          <figure key={r._id} className="card flex flex-col gap-4 p-6">
            <Stars value={r.rating} />
            <blockquote className="flex-1 text-nil-900">{r.comment}</blockquote>
            <figcaption className="flex items-center gap-3 text-sm">
              <Avatar user={{ name: r.reviewer?.name, image: r.reviewer?.profileImage }} />
              <span><b>{r.reviewer?.name}</b><br /><span className="text-mute">bought {r.listing?.title}</span></span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
