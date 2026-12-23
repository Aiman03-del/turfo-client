// ============================================================
// Root layout: navbar, page content, footer (every page)
// ============================================================
import "./globals.css";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Providers from "@/components/layout/Providers";

export const metadata = {
  title: "Turfo — Find your pitch. Play more.",
  description: "Book football and cricket turfs by the hour. Real slots, online payment, no double booking.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-white/10 py-10">
            <div className="wrap flex flex-col items-center justify-between gap-4 text-sm text-white/50 sm:flex-row">
              {/* Logo: sporty TURFO wordmark, transparent */}
              <Link href="/" aria-label="Turfo home" className="flex min-h-11 items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.svg" alt="Turfo" className="h-9 w-auto" />
              </Link>
              <p>Book your game, skip the phone calls.</p>
              <nav className="flex gap-5">
                <Link href="/" className="inline-flex min-h-11 items-center hover:text-lime-glow">Find Turf</Link>
                <Link href="/dashboard" className="inline-flex min-h-11 items-center hover:text-lime-glow">Dashboard</Link>
                <Link href="/register" className="inline-flex min-h-11 items-center hover:text-lime-glow">List your turf</Link>
              </nav>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
