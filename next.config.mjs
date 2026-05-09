/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Keep Next.js App Router client-side cache disabled for dynamic pages.
  // Without this, a visitor who navigates away and back via <Link> sees
  // a stale RSC payload of the previous landing for a few frames before
  // the new one is fetched — that's the "flash of HRC then correct
  // landing" reported in the field.
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
  },
  // Force the browser and any upstream proxy (nginx, Cloudflare) to
  // revalidate the homepage HTML on every load. Required because the
  // homepage is dynamic (active_landing changes live) but Next.js only
  // emits `Cache-Control: private, no-cache, no-store, max-age=0,
  // must-revalidate` for route handlers — not for the HTML of a page
  // with `dynamic = 'force-dynamic'`. nginx can still serve a 3-second
  // stale copy unless we say otherwise, which causes the visible flash.
  async redirects() {
    return [
      {
        source: '/',
        destination: 'https://maxxforr.ru/promo',
        permanent: false,
      },
      {
        source: '/code',
        destination: 'https://maxxforr.ru/promo',
        permanent: false,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, max-age=0' },
          { key: 'Pragma', value: 'no-cache' },
        ],
      },
    ]
  },
}

export default nextConfig
