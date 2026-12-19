import Link from "next/link";

export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M6 6h38l14 14v38H6z" fill="#f2ae1c" stroke="#11173a" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="46" cy="18" r="4" fill="#fff" stroke="#11173a" strokeWidth="3" />
      <path d="M21 22v28M21 22h10a8 8 0 010 14H21m0 0h12a8 8 0 010 14H21" fill="none" stroke="#11173a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Logo({ light }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Bechedaw.com home">
      <LogoMark />
      <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-nil-950"}`}>
        Bechedaw<span className="text-genda-500">.com</span>
      </span>
    </Link>
  );
}
