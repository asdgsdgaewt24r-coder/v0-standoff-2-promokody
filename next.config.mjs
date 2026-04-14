/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        // /claim=ABC123 → /api/claim?code=ABC123
        source: '/claim=:code',
        destination: '/api/claim?code=:code',
      },
    ]
  },
}

export default nextConfig
