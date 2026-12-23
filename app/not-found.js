// ============================================================
// 404 page
// ============================================================
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="text-6xl font-extrabold text-lime-glow">404</p>
      <h1 className="mt-4 text-2xl font-bold">This pitch does not exist</h1>
      <p className="muted mt-2">The page you are looking for was moved or never existed.</p>
      <Link href="/" className="btn mt-8">Find a turf</Link>
    </div>
  );
}
