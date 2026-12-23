import Link from "next/link";

export const metadata = { title: "About Us" };

const facts = [
  ["Verified sellers", "Every seller is approved by an admin before posting."],
  ["Reviewed listings", "Nothing appears publicly until a moderator approves it."],
  ["Honest ratings", "Only buyers with a delivered order can leave a review."],
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Built for people who would rather pass things on than throw them away.</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="space-y-4 text-lg text-nil-800">
          <p>Bechedaw means "sell it". We started Bechedaw.com after watching friends lose money and time in buy-and-sell groups where nobody could tell a real seller from a scammer.</p>
          <p>So we built one organised place for pre-owned goods: searchable, moderated, and backed by online payments instead of cash handed over in a stranger's car.</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/products/sofa-set.jpg" alt="" className="w-full rounded-2xl border-2 border-nil-950 shadow-[6px_6px_0_#f2ae1c]" />
      </div>
      <ul className="mt-14 grid gap-5 md:grid-cols-3">
        {facts.map(([t, d]) => <li key={t} className="card p-6"><h2 className="text-xl font-bold">{t}</h2><p className="mt-2 text-sm text-mute">{d}</p></li>)}
      </ul>
      <div className="mt-14 flex gap-4"><Link href="/listings" className="btn btn-primary">Browse listings</Link><Link href="/contact" className="btn btn-outline">Contact us</Link></div>
    </div>
  );
}
