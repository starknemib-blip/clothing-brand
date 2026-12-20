/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb-memory-server', 'socket.io'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
