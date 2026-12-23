import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page page-narrow stack">
      <p className="label">404</p>
      <h1>Index out of bounds</h1>
      <p className="muted">That page does not exist.</p>
      <div>
        <Link href="/dashboard" className="btn btn-primary">
          Back to the dashboard
        </Link>
      </div>
    </div>
  );
}
