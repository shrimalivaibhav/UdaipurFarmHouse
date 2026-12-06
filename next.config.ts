import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/": ["./docs/UDAIPUR_FARMHOUSE_REPORT.md"],
  },
};

export default nextConfig;
