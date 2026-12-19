import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="tag w-48 bg-genda-500 p-5 text-center"><span className="tag-hole" /><span className="font-display text-6xl font-extrabold">404</span></div>
      <h1 className="mt-8 text-4xl font-extrabold">This page is not for sale</h1>
      <p className="mt-3 text-mute">The link may be broken, or the listing was removed.</p>
      <Link href="/" className="btn btn-primary mt-8">Back to homepage</Link>
    </div>
  );
}
