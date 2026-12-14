import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow HMR and dev assets from localhost and local network / VM adapters
  allowedDevOrigins: [
    "localhost",
    "127.0.0.1",
    "172.31.16.1",
    "192.168.153.1",
    "*.*.*.*",
  ],
};

export default nextConfig;
