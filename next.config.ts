import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/furniture", destination: "https://furniture.waseemabbas.online/", permanent: true },
      { source: "/furniture/:path*", destination: "https://furniture.waseemabbas.online/", permanent: true },
      { source: "/real-estate", destination: "https://realestate.waseemabbas.online/", permanent: true },
      { source: "/real-estate/:path*", destination: "https://realestate.waseemabbas.online/", permanent: true },
      { source: "/marketplace/:path*", destination: "https://products.waseemabbas.online/", permanent: true },
      { source: "/", has: [{ type: "host", value: "products.waseemabbas.online" }], destination: "https://waseem94.gumroad.com/", permanent: false },
    ];
  },
};

export default nextConfig;
