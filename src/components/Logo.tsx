import Link from "next/link";

/** Three array cells, the middle one marked. */
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="Tech-DSA home">
      <svg width="30" height="18" viewBox="0 0 30 18" aria-hidden="true">
        <rect x="10.5" y="1" width="9" height="16" fill="var(--marker)" />
        <path d="M2 1h26a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
        <path d="M10.5 1v16M19.5 1v16" stroke="var(--ink)" strokeWidth="1.6" />
      </svg>
      <span>Tech-DSA</span>
    </Link>
  );
}
