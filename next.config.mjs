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
        // Using regex unnamed param to safely handle = sign
        source: '/claim=:code([A-Za-z0-9]+)',
        destination: '/api/claim?code=:code',
      },
    ]
  },
}

export default nextConfig
