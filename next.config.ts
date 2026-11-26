import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a minimal, self-contained build in .next/standalone —
  // what the Dockerfile copies into the final image, instead of
  // shipping the entire node_modules folder.
  output: "standalone",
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
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
