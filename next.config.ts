import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: {
    buildActivity: false,
  },
  experimental: {
    allowedDevOrigins: ["http://192.168.0.71:3000"],
  },
  serverActions: {
    bodySizeLimit: "50mb", // pick a value you like (e.g. 10mb, 20mb)
  },
};

export default nextConfig;
