// ============================================================
// Formatting helpers: money, dates, times
// ============================================================
export const money = (n) => `৳${Number(n || 0).toLocaleString("en-IN")}`;

export function prettyDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d) ? dateStr
    : d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

// "18:00" -> "6:00 PM"
export function prettyTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export const hoursBetween = (start, end) => {
  const toMin = (t) => { const [h, m] = (t || "0:0").split(":").map(Number); return h * 60 + m; };
  return (toMin(end) - toMin(start)) / 60;
};
