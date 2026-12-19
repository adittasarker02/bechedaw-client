import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata = { title: "Unauthorized" };

export default function Unauthorized() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <ShieldAlert size={56} className="text-lal-600" />
      <h1 className="mt-5 text-4xl font-extrabold">You cannot open this page</h1>
      <p className="mt-3 text-mute">Your account does not have permission to view it. If you think this is a mistake, log in with another account or contact us.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn btn-primary">Back to homepage</Link>
        <Link href="/login" className="btn btn-outline">Switch account</Link>
      </div>
    </div>
  );
}
