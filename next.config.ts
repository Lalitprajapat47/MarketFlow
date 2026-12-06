
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output is required by our local Docker image.
  // Vercel uses its own build adapter, so disable standalone there.
  output: process.env.VERCEL ? undefined : "standalone",

  allowedDevOrigins: ["register-statistic-bootie.ngrok-free.dev"],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
