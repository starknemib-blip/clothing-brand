/** @type {import('next').NextConfig} */
const apiOrigin = process.env.API_PROXY_TARGET || 'http://localhost:5000';

const nextConfig = {
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${apiOrigin}/api/:path*` },
      { source: '/uploads/:path*', destination: `${apiOrigin}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
