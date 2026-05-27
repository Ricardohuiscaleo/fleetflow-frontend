import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL || "http://10.0.1.29:8080"}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
