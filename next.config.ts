
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,

  allowedDevOrigins: ["192.168.1.48", "192.168.1.33"],

  experimental: {
    agentFeedback: true,
  },

  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

// async rewrites() {
//   return [
//     {
//       source: "/api/:path*",
//       destination:
//         "https://baking-visible-agency.ngrok-free.dev/booking/api/:path*",
//     },
//   ];
// },
};

export default nextConfig;
