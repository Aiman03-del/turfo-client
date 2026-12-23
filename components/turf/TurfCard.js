"use client";
// ============================================================
// Turf card + pitch visual fallback when no photo
// ============================================================
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { money } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Pitch visual used when a turf has no photo (seed turfs have none):
// flat deep-green panel with simple pitch markings, no fake stock photo.
export function TurfVisual({ turf, className = "h-44" }) {
  if (turf?.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={turf.imageUrl} alt={turf.name} loading="lazy"
                className={`w-full object-cover ${className}`} />;
  }
  return (
    <div className={`relative w-full overflow-hidden bg-pitch-800 ${className}`}
         aria-hidden>
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-25">
        <g fill="none" stroke="#b8f34d" strokeWidth="1.5">
          <rect x="18" y="14" width="364" height="172" rx="4" />
          <line x1="200" y1="14" x2="200" y2="186" />
          <circle cx="200" cy="100" r="34" />
          <rect x="18" y="58" width="52" height="84" />
          <rect x="330" y="58" width="52" height="84" />
        </g>
      </svg>
    </div>
  );
}

export default function TurfCard({ turf }) {
  return (
    <Card as="article" className="group overflow-hidden transition hover:border-lime-glow/40">
      <div className="relative">
        <TurfVisual turf={turf} />
        <Badge className="absolute left-4 top-4 bg-pitch-950/70 text-lime-glow">
          {turf.sport === "both" ? "Football & cricket" : turf.sport}
        </Badge>
        {turf.isActive === false && (
          <Badge variant="danger" className="absolute right-4 top-4">Inactive</Badge>
        )}
      </div>
      <div className="p-5">
        <h3 className="truncate text-lg font-bold">{turf.name}</h3>
        <p className="muted mt-1 flex items-center gap-1.5 text-sm">
          <MapPin className="h-4 w-4 shrink-0 text-lime-glow" /> {turf.location}
        </p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <p><span className="text-xl font-extrabold">{money(turf.pricePerHour)}</span>
             <span className="muted text-sm"> /hour</span></p>
          <Button asChild size="sm"><Link href={`/turfs/detail?id=${turf._id}`} >
            Book now <ArrowRight className="h-4 w-4" />
          </Link></Button>
        </div>
      </div>
    </Card>
  );
}
