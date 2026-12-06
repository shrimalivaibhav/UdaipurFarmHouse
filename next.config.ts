import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/": ["./docs/UDAIPUR_FARMHOUSE_REPORT.md"],
    "/report": ["./docs/UDAIPUR_FARMHOUSE_REPORT.md"],
    "/api/report": ["./docs/UDAIPUR_FARMHOUSE_REPORT.md"],
  },
};

export default nextConfig;
