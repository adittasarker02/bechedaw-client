import { BadgeCheck, ListChecks, Lock, MessagesSquare, Sparkles } from "lucide-react";

const reasons = [
  [BadgeCheck, "Verified sellers", "Admins approve every seller before they can post a single listing."],
  [ListChecks, "Moderated listings", "New listings wait for review, so spam and scams do not reach you."],
  [Lock, "Secure payments", "Amounts are read from our database and verified with the gateway on the server."],
  [MessagesSquare, "Community reviews", "Only buyers with a delivered order can rate a seller, and only once."],
  [Sparkles, "AI shopping assistant", "Describe what you want and get matches from real listings, never invented ones."],
];

export default function WhyChoose() {
  return (
    <section className="bg-genda-100 py-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Why choose Bechedaw.com?</h2>
          <p className="mt-4 text-nil-800">Social media buy-and-sell groups are noisy and risky. We replaced the guesswork with checks you can see.</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {reasons.map(([Icon, title, text], i) => (
            <li key={title} className={`card flex gap-4 p-5 ${i === 4 ? "sm:col-span-2" : ""}`}>
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-nil-900 text-genda-500"><Icon size={22} /></span>
              <span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-mute">{text}</p>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
