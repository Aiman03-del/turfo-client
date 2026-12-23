"use client";
// ============================================================
// Booking card: shared by player history + owner approvals
// ============================================================
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { money, prettyDate, prettyTime } from "@/lib/format";
import { StatusBadge } from "@/components/ui";
import { Card } from "@/components/ui/card";

// One booking as a clean card (used by player history + owner approvals).
export default function BookingCard({ booking, showPlayer = false, children }) {
  return (
    <Card as="article" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{booking.turf?.name || "Turf"}</h3>
          {showPlayer && booking.player?.name && (
            <p className="muted mt-0.5 text-sm">
              {booking.player.name}{booking.player.email ? ` · ${booking.player.email}` : ""}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <StatusBadge value={booking.status} />
          {/* Avoid duplicate badges (e.g. status "paid" + paymentStatus "paid") */}
          {booking.paymentStatus && booking.paymentStatus !== booking.status && (
            <StatusBadge value={`Payment: ${booking.paymentStatus}`} />
          )}
        </div>
      </div>
      <div className="muted mt-4 flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
        {booking.turf?.location && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-lime-glow" /> {booking.turf.location}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-lime-glow" /> {prettyDate(booking.date)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-lime-glow" />
          {prettyTime(booking.startTime)} – {prettyTime(booking.endTime)}
        </span>
        <span className="font-bold text-white">{money(booking.totalPrice)}</span>
      </div>
      {children && <div className="mt-5 flex flex-wrap gap-2.5">{children}</div>}
    </Card>
  );
}
