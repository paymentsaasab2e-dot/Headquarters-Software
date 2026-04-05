import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/subscriptions",
        destination: "/billing/subscriptions",
        permanent: true,
      },
      {
        source: "/subscriptions/:id",
        destination: "/billing/subscriptions/:id",
        permanent: true,
      },
      {
        source: "/billing/plans",
        destination: "/platform/plans",
        permanent: true,
      },
      {
        source: "/table-demo",
        destination: "/dashboard",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
