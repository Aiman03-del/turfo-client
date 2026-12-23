// ============================================================
// API client: base URL from env, JWT storage, fetch wrapper
// ============================================================
// Fetch wrapper for the Express API. Base URL comes from the environment:
// NEXT_PUBLIC_API_URL, e.g. http://localhost:5000/api (see .env.local.example).
// The JWT is kept in localStorage (see project README for why + the trade-off)
// and sent as "Authorization: Bearer <token>".
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export function getToken() {
  return typeof window === "undefined" ? null : localStorage.getItem("turfo_token");
}
export function saveAuth(token, user) {
  localStorage.setItem("turfo_token", token);
  localStorage.setItem("turfo_user", JSON.stringify(user));
  window.dispatchEvent(new Event("turfo-auth")); // lets the Navbar refresh
}
export function clearAuth() {
  localStorage.removeItem("turfo_token");
  localStorage.removeItem("turfo_user");
  window.dispatchEvent(new Event("turfo-auth"));
}
export function getSavedUser() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("turfo_user")); } catch { return null; }
}

// Only allow internal return paths after login (blocks open-redirect ?next=//evil.com).
export function safeNext(next, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login")
    ? next
    : fallback;
}

export async function api(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...options.headers,
      },
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Could not reach the server. Please check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || "Something went wrong. Please try again.");
    error.status = res.status;
    throw error;
  }
  return data;
}
