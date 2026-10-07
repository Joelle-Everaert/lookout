import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The dev server already listens on 0.0.0.0, but Next blocks requests to its
  // dev-only assets (/_next, HMR socket) from any host other than the one it
  // was started with, so reaching it from a phone on the LAN 403s. The pattern
  // is a range rather than one address: DHCP hands out a new one regularly.
  // Development only, and never consulted by `next build`.
  allowedDevOrigins: ["192.168.*.*"],
  // `next dev` locks its build directory to one running instance, even across
  // ports, so dev and dev:archi need separate ones to run side by side. Keyed
  // on its own variable rather than on NEXT_PUBLIC_WORKSPACE: Vercel sets that
  // one in production too, and a local convenience has no business moving
  // where a production build writes its output.
  distDir: process.env.LOOKOUT_DIST_DIR ?? ".next",
  // The settings route used to live at /reglages; keep old bookmarks working.
  redirects: async () => [
    { source: "/reglages", destination: "/settings", permanent: true },
  ],
};

export default nextConfig;
