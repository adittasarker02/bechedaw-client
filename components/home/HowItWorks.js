import { UserPlus, PackageSearch, CreditCard, PackageCheck } from "lucide-react";

const steps = [
  [UserPlus, "Create your account", "Sign up as a buyer, or as a seller and get verified by our team."],
  [PackageSearch, "List or browse", "Post what you want to sell, or search by category, price and city."],
  [CreditCard, "Pay securely", "Pay online. The seller is notified only after the payment is verified."],
  [PackageCheck, "Receive and review", "Confirm delivery, then rate the seller to help the next buyer."],
];

export default function HowItWorks() {
  return (
    <section className="border-y-2 border-nil-950 bg-nil-900 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">How Bechedaw.com works</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([Icon, title, text], i) => (
            <li key={title} className="relative rounded-2xl border border-nil-100/20 bg-nil-800 p-6">
              <span className="font-display absolute right-5 top-4 text-5xl font-extrabold text-nil-100/10">{i + 1}</span>
              <span className="grid size-12 place-items-center rounded-xl bg-genda-500 text-nil-950"><Icon /></span>
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm text-nil-100/75">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
