export const metadata = { title: "Terms and Conditions" };

const terms = [
  ["Accounts", "You must provide accurate details. Sellers need admin approval before posting listings."],
  ["Listings", "Items must be legal, honestly described and owned by the seller. Admins may reject or remove any listing."],
  ["Payments", "All purchases are paid online through our gateway. The price is always the one stored on the listing."],
  ["Orders and refunds", "Buyers confirm delivery when they receive the item. Refund requests are reviewed by an admin."],
  ["Reviews", "Only buyers with a delivered order may review, once per order. Abusive reviews are removed."],
  ["Bans", "Accounts that break these terms or defraud others can be banned."],
];

export default function Terms() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-extrabold">Terms and Conditions</h1>
      <p className="mt-2 text-mute">Please read these rules before you buy or sell.</p>
      <dl className="mt-10 space-y-8">
        {terms.map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-1 text-nil-800">{d}</dd></div>)}
      </dl>
    </div>
  );
}
