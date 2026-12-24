import type { NextConfig } from "next";
import { getGameUrl, getSiteUrl, getWebVitalsEndpoint } from "./lib/env";

const isDev = process.env.NODE_ENV === "development";
const TURNSTILE = "https://challenges.cloudflare.com";

// Speed Insights loads its script from this host in development only; React needs eval there too.
const devScripts = isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : "";
const webVitals = getWebVitalsEndpoint();
const connections = [
  "'self'",
  new URL(getGameUrl()).origin,
  ...(webVitals ? [new URL(webVitals, getSiteUrl()).origin] : []),
].join(" ");

// shortcut: inline scripts are allowed, because a nonce needs every page rendered per request and cacheComponents
// prerenders them. Move to nonces or hashes if a page ever shows HTML written by users.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}${devScripts}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", // blob: previews the pictures of a bug report
  `connect-src ${connections}`,
  `frame-src ${TURNSTILE}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
        ],
      },
    ];
  },
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
