/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  webpack: (config, { dev }) => {
    if (dev && (process.env.WATCHPACK_POLLING === "true" || process.env.CHOKIDAR_USEPOLLING === "true")) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }
    return config;
  },
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: (process.env.INTERNAL_API_URL || "http://localhost:8000") + "/api/v1/:path*",
      },
      {
        source: "/ws/:path*",
        destination: (process.env.INTERNAL_WS_URL || "http://localhost:8000") + "/ws/:path*",
      },
    ];
  },
};

export default nextConfig;

