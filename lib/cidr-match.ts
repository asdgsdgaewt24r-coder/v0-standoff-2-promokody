// Fast IPv4 CIDR matching via 32-bit int math.
// IPv6 is not datacenter-masked in our ranges, so we safely skip it.

export function ipv4ToInt(ip: string): number | null {
  const parts = ip.split('.')
  if (parts.length !== 4) return null
  let result = 0
  for (let i = 0; i < 4; i++) {
    const n = Number(parts[i])
    if (!Number.isInteger(n) || n < 0 || n > 255) return null
    result = (result << 8) | n
  }
  // Force unsigned
  return result >>> 0
}

export interface ParsedCidr {
  cidr: string
  base: number
  mask: number
  bits: number
}

export function parseCidr(cidr: string): ParsedCidr | null {
  const [ip, bitsStr] = cidr.split('/')
  if (!ip || !bitsStr) return null
  const bits = Number(bitsStr)
  if (!Number.isInteger(bits) || bits < 0 || bits > 32) return null
  const base = ipv4ToInt(ip)
  if (base === null) return null
  // Mask: for /24 -> 0xFFFFFF00
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0
  return { cidr, bits, mask, base: (base & mask) >>> 0 }
}

export function ipInCidr(ip: string, parsed: ParsedCidr): boolean {
  const intIp = ipv4ToInt(ip)
  if (intIp === null) return false
  return ((intIp & parsed.mask) >>> 0) === parsed.base
}

export function findMatchingCidr(ip: string, ranges: ParsedCidr[]): ParsedCidr | null {
  const intIp = ipv4ToInt(ip)
  if (intIp === null) return null
  for (const r of ranges) {
    if (((intIp & r.mask) >>> 0) === r.base) return r
  }
  return null
}
