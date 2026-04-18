/**
 * Normalize an IP address so the same client always produces the same string.
 *
 * Handles two classic sources of mismatch:
 * 1. IPv4-mapped IPv6 addresses — `::ffff:1.2.3.4` is the SAME IP as `1.2.3.4`,
 *    but Node / nginx / Next.js may deliver either form depending on socket
 *    family. If we don't normalize, the admin may see `::ffff:1.2.3.4` in the
 *    "Recent visitors" list, ban it, and the next request (which comes in as
 *    plain `1.2.3.4`) silently bypasses the block.
 * 2. Whitespace & case — X-Forwarded-For sometimes contains spaces after
 *    commas, and IPv6 is case-insensitive but postgres text comparison is not.
 */
export function normalizeIp(ip: string | null | undefined): string | null {
  if (!ip) return null
  let s = String(ip).trim().toLowerCase()
  if (!s) return null

  // Strip IPv6 zone index (e.g. "fe80::1%eth0")
  const zoneIdx = s.indexOf('%')
  if (zoneIdx !== -1) s = s.slice(0, zoneIdx)

  // Collapse IPv4-mapped IPv6 (::ffff:1.2.3.4) and ::ffff:0:1.2.3.4 to plain IPv4
  const mapped = s.match(/^::ffff:(?:0:)?(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/)
  if (mapped) return mapped[1]

  return s
}
