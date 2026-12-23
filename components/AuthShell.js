import Link from "next/link";
import Logo from "./Logo";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r-2 border-nil-950 bg-genda-500 p-12 lg:flex">
        <Logo />
        <div>
          <p className="font-display text-5xl font-extrabold leading-tight">Sell the sofa. Find the bike. Skip the group chat chaos.</p>
          <ul className="mt-8 space-y-2 font-semibold text-nil-900">
            <li>Admin-approved sellers</li>
            <li>Listings reviewed before they appear</li>
            <li>Payments checked on the server</li>
          </ul>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/products/sofa-set.jpg" alt="" className="absolute -bottom-10 -right-16 w-96 rotate-6 rounded-2xl border-2 border-nil-950 opacity-90" />
      </aside>
      <section className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-mute">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-center text-sm text-mute">{footer}</p>
        </div>
      </section>
    </div>
  );
}

export const AuthLink = ({ href, children }) => <Link href={href} className="font-bold text-nil-700 underline">{children}</Link>;
