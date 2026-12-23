"use client";
// ============================================================
// Home page: hero + search, turf listing, how it works, owner CTA
// ============================================================
import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, CreditCard,
  MapPin, Search, ShieldCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import TurfCard from "@/components/turf/TurfCard";
import { Empty, ErrorState, Fade, SkeletonCards } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

// Home: dark premium hero + server-side search / filter / sort / pagination.
// This page only sends query params; all filtering happens on the API.
export default function HomePage() {
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [sport, setSport] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [debounced, setDebounced] = useState({ q: "", location: "", maxPrice: "" });

  // Debounce typing so we do not hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebounced({ q, location, maxPrice }), 350);
    return () => clearTimeout(t);
  }, [q, location, maxPrice]);

  const params = new URLSearchParams({ page: String(page), sort, limit: "9" });
  if (debounced.q) params.set("q", debounced.q);
  if (debounced.location) params.set("location", debounced.location);
  if (sport) params.set("sport", sport);
  if (debounced.maxPrice) params.set("maxPrice", debounced.maxPrice);

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["turfs", params.toString()],
    queryFn: () => api(`/turfs?${params}`),
    placeholderData: (prev) => prev,
  });

  const resetPage = (fn) => (e) => { fn(e.target.value); setPage(1); };
  const hasFilters = q || location || sport || maxPrice;
  const clearFilters = () => {
    setQ(""); setLocation(""); setSport(""); setMaxPrice(""); setSort("newest"); setPage(1);
  };

  return (
    <>
            {/* ===== Hero Section: headline + search bar ===== */}
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <svg viewBox="0 0 800 300" preserveAspectRatio="none"
               className="absolute bottom-0 left-1/2 w-[70rem] max-w-none -translate-x-1/2 opacity-[0.07]">
            <g fill="none" stroke="#b8f34d" strokeWidth="1.5">
              <ellipse cx="400" cy="300" rx="380" ry="180" />
              <ellipse cx="400" cy="300" rx="240" ry="110" />
              <line x1="20" y1="300" x2="780" y2="300" />
            </g>
          </svg>
        </div>

        <div className="wrap relative pb-16 pt-16 text-center sm:pt-24">
          <Fade>
            <Badge variant="outline" className="mx-auto px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-glow" />
              Football &amp; cricket turfs, bookable by the hour
            </Badge>
            <h1 className="mx-auto mt-7 max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
              Find your perfect{" "}
              <span className="text-lime-glow">turf.</span>
              <br />Play more.
            </h1>
            <p className="muted mx-auto mt-6 max-w-xl text-lg">
              Browse available turfs, pick an exact time slot, and pay online.
              No phone calls, no double booking — just game time.
            </p>
          </Fade>

          <Fade delay={0.1}>
            <Card as="form"
              className="mx-auto mt-10 grid max-w-4xl gap-3 p-3 text-left sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center sm:rounded-full"
              onSubmit={(e) => {
                e.preventDefault();
                document.getElementById("turfs")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <label className="flex min-w-0 items-center gap-2 px-3">
                <Search className="h-5 w-5 shrink-0 text-lime-glow" />
                <span className="sr-only">Search turf name</span>
                <input value={q} onChange={resetPage(setQ)} placeholder="Search by turf name"
                       className="w-full bg-transparent py-2.5 outline-none placeholder:text-white/40" />
              </label>
              <label className="flex min-w-0 items-center gap-2 border-white/10 px-3 sm:border-l">
                <MapPin className="h-5 w-5 shrink-0 text-lime-glow" />
                <span className="sr-only">Location</span>
                <input value={location} onChange={resetPage(setLocation)} placeholder="Area or location"
                       className="w-full bg-transparent py-2.5 outline-none placeholder:text-white/40" />
              </label>
              <label>
                <span className="sr-only">Sport</span>
                <Select value={sport || "all"} ariaLabel="Sport"
                        onValueChange={(v) => { setSport(v === "all" ? "" : v); setPage(1); }}
                        className="rounded-full py-2.5 sm:w-40"
                        options={[
                          { value: "all", label: "All sports" },
                          { value: "football", label: "Football" },
                          { value: "cricket", label: "Cricket" },
                          { value: "both", label: "Football & cricket" },
                        ]} />
              </label>
              <Button type="submit"><Search className="h-4 w-4" /> Show turfs</Button>
            </Card>
            <p className="muted mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm">
              <span className="inline-flex items-center gap-1.5"><CalendarCheck className="h-4 w-4 text-lime-glow" /> Book in minutes</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-lime-glow" /> No double booking</span>
              <span className="inline-flex items-center gap-1.5"><CreditCard className="h-4 w-4 text-lime-glow" /> Pay online</span>
            </p>
          </Fade>
        </div>
      </section>

      {/* ---------- Listing ---------- */}
      <section id="turfs" className="wrap scroll-mt-24 pb-8 pt-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Available turfs</h2>
            <p className="muted mt-1">
              {isError ? "Couldn’t load turfs" : data ? `${data.total} turf${data.total === 1 ? "" : "s"} available` : "Loading turfs…"}
              {isFetching && !isPending ? " · updating…" : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label>
              <span className="sr-only">Max price per hour</span>
              <Input type="number" min="0" value={maxPrice} onChange={resetPage(setMaxPrice)}
                     placeholder="Max ৳ / hour" className="w-36 py-2.5" />
            </label>
            <label>
              <span className="sr-only">Sort turfs</span>
              <Select value={sort} ariaLabel="Sort turfs"
                      onValueChange={(v) => { setSort(v); setPage(1); }}
                      className="w-52 py-2.5"
                      options={[
                        { value: "newest", label: "Newest first" },
                        { value: "priceAsc", label: "Price: low to high" },
                        { value: "priceDesc", label: "Price: high to low" },
                        { value: "nameAsc", label: "Name A–Z" },
                      ]} />
            </label>
          </div>
        </div>

        {isPending ? (
          <SkeletonCards count={9} />
        ) : isError ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : data.turfs.length === 0 ? (
          <Empty
            title={hasFilters ? "No turfs match your filters" : "No turfs listed yet"}
            text={hasFilters ? "Try a different name, area or price — or clear the filters to see everything." : "New turfs will appear here once owners list them."}
            action={hasFilters && <Button onClick={clearFilters} >Clear filters</Button>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.turfs.map((turf, i) => (
              <Fade key={turf._id} delay={Math.min(i, 5) * 0.05}>
                <TurfCard turf={turf} />
              </Fade>
            ))}
          </div>
        )}

        {data && data.totalPages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-4" aria-label="Turf pages">
            <Button variant="outline" size="sm"  disabled={page <= 1}
                    onClick={() => setPage(page - 1)}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="muted text-sm">Page {page} of {data.totalPages}</span>
            <Button variant="outline" size="sm"  disabled={page >= data.totalPages}
                    onClick={() => setPage(page + 1)}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </nav>
        )}
      </section>

      {/* ---------- How it works ---------- */}
      <section className="wrap py-16">
        <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 text-center sm:grid-cols-3">
          {[
            [Search, "Find a turf", "Search by name, area, sport or price."],
            [CalendarCheck, "Pick your slot", "Choose a date and time. Unavailable times are blocked before you book."],
            [CreditCard, "Pay & play", "Pay online, the owner approves, you play."],
          ].map(([Icon, title, text], i) => (
            <Fade key={title} delay={i * 0.08}>
              <Card className="h-full p-7">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-lime-glow/15 text-lime-glow">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-bold">{title}</h3>
                <p className="muted mt-1.5 text-sm">{text}</p>
              </Card>
            </Fade>
          ))}
        </div>
      </section>

      {/* ---------- Owner CTA ---------- */}
      <section className="wrap pb-20">
        <Fade>
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-pitch-900 px-7 py-12 text-center sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight">
              Own a turf? <span className="text-lime-glow">List it on Turfo.</span>
            </h2>
            <p className="muted mx-auto mt-3 max-w-lg">
              Reach players near you, approve bookings from your dashboard,
              and never double-book a slot again.
            </p>
            <Button asChild className="mt-7"><Link href="/register?role=owner" >
              List your turf <ArrowRight className="h-4 w-4" />
            </Link></Button>
          </div>
        </Fade>
      </section>
    </>
  );
}
