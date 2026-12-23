/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export for Cloudflare Pages: `next build` writes plain
  // HTML/CSS/JS to out/ (no Node server needed). Dynamic segments are
  // not exportable, so record pages take query params instead:
  // /turfs/detail?id=…, /payment?bookingId=…, /my-turfs/edit?id=…
  output: "export",
  // No image optimization server on static hosting. Turf images are
  // owner-supplied URLs, rendered with plain <img> anyway.
  images: { unoptimized: true },
  // Single build worker, no worker threads: keeps `next build` light and
  // avoids build-worker crashes on small/shared machines.
  experimental: { cpus: 1, workerThreads: false },
};
export default nextConfig;
