"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { post } from "./api";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/problems", label: "Questions" },
  { href: "/folders", label: "My folders" },
  { href: "/mock", label: "Mock test" },
];

export function AppHeader({ name }: { name: string }) {
  const path = usePathname();
  const router = useRouter();
  const active = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  async function signOut() {
    await post("/api/auth/logout");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="app-header">
      <Logo href="/dashboard" />
      <nav className="app-nav" aria-label="Main">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} aria-current={active(item.href)}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="header-end">
        <Link href="/profile" className="btn btn-quiet btn-sm header-name" aria-current={active("/profile")}>
          {name}
        </Link>
        <Link href="/settings" className="btn btn-quiet btn-icon" aria-label="Settings" title="Settings">
          <Settings size={17} aria-hidden />
        </Link>
        <ThemeToggle />
        <button type="button" className="btn btn-quiet btn-icon" onClick={signOut} aria-label="Sign out" title="Sign out">
          <LogOut size={17} aria-hidden />
        </button>
      </div>
    </header>
  );
}
