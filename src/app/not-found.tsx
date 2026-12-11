import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-display text-3xl">Page not found</h1>
      <p className="mt-2 text-muted">The page you are looking for does not exist or was removed.</p>
      <Link href="/" className="btn mt-6">Go to the home page</Link>
    </div>
  );
}
