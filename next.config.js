/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.freetouse.com' },
      { protocol: 'https', hostname: '**.freetouse.com' },
      { protocol: 'https', hostname: 'image.pollinations.ai' },
    ],
  },
};

module.exports = nextConfig;
