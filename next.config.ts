import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // The dev server already listens on 0.0.0.0, but Next blocks requests to its
  // dev-only assets (/_next, HMR socket) from any host other than the one it
  // was started with, so reaching it from a phone on the LAN 403s. The pattern
  // is a range rather than one address: DHCP hands out a new one regularly.
  // Development only, and never consulted by `next build`.
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
