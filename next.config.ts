import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@prisma/client", "bcryptjs"],
  async rewrites() {
    const apiUrl = process.env.EXPRESS_API_URL;
    if (!apiUrl && process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl || "http://localhost:4000"}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
