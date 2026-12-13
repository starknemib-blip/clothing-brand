/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'mongodb-memory-server'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
