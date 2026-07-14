import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/**/*": ["./src/lib/douyin/a-bogus.js"],
  },
};

export default nextConfig;
