import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  if (await currentUser()) redirect("/dashboard");
  const params = await searchParams;
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo />
        <blockquote>
          If you can&apos;t <span className="marked">explain</span> it, you are not ready to code it.
        </blockquote>
        <p className="muted small">Explain · Dry run · Code · Review</p>
      </aside>
      <main className="auth-main">
        <div className="row" style={{ position: "absolute", top: 16, right: 16 }}>
          <ThemeToggle />
        </div>
        <AuthForm startWithSignup={params.new === "1"} />
      </main>
    </div>
  );
}
