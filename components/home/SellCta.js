import Link from "next/link";

export default function SellCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
      <div className="tag relative bg-genda-500 px-6 py-14 sm:px-14">
        <span className="tag-hole" />
        <div className="flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">Got something to sell? List it this week.</h2>
            <p className="mt-3 text-nil-900">Apply as a seller, get verified, and reach buyers who are already searching.</p>
          </div>
          <Link href="/become-seller" className="btn btn-primary !min-h-12 !px-7">Start Selling</Link>
        </div>
      </div>
    </section>
  );
}
