import type { MetadataRoute } from 'next'

/**
 * robots.txt for sopruit.com
 *
 * Counter-intuitive design choice: we do NOT add `Disallow: /admin`
 * or `Disallow: /sub` here. Listing those paths in robots.txt would
 * actively *advertise* their existence to anyone scanning the file
 * looking for "interesting" hidden URLs (a standard recon step for
 * automated scanners and human attackers). The middleware already
 * returns 404 to bots on those paths, so they stay invisible.
 *
 * What we DO disallow:
 *   - `/api/*`   — internal endpoints, no SEO value, leaking them
 *                  helps no-one and invites probing.
 *   - `/_next/*` — Next.js build artifacts, never useful publicly.
 *
 * Everything else (landings, marketing pages) is freely crawlable so
 * search engines can index `/`, `/knife`, `/knife2`, `/hrc`.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/'],
      },
    ],
    sitemap: 'https://sopruit.com/sitemap.xml',
    host: 'https://sopruit.com',
  }
}
