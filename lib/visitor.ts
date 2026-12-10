// Server-side visitor lookup shared by the terminal's `dox` and `weather` commands.
// Uses ipinfo.io (token stays on the server) and falls back to Vercel's free geo headers.

export type VisitorInfo = {
  ip: string | null
  hostname: string | null
  city: string | null
  region: string | null
  country: string | null
  postal: string | null
  lat: number | null
  lon: number | null
  org: string | null
  timezone: string | null
}

const LOCAL_IPS = new Set(["::1", "127.0.0.1", "::ffff:127.0.0.1"])

export function getClientIp(h: Headers): string {
  const ip = (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || ""
  return LOCAL_IPS.has(ip) ? "" : ip
}

function fromVercelHeaders(h: Headers, ip: string): VisitorInfo | null {
  const country = h.get("x-vercel-ip-country")
  if (!country) return null
  const decode = (v: string | null) => (v ? decodeURIComponent(v) : null)
  const lat = parseFloat(h.get("x-vercel-ip-latitude") || "")
  const lon = parseFloat(h.get("x-vercel-ip-longitude") || "")
  return {
    ip: ip || null,
    hostname: null,
    city: decode(h.get("x-vercel-ip-city")),
    region: h.get("x-vercel-ip-country-region"),
    country,
    postal: h.get("x-vercel-ip-postal-code"),
    lat: Number.isFinite(lat) ? lat : null,
    lon: Number.isFinite(lon) ? lon : null,
    org: null,
    timezone: h.get("x-vercel-ip-timezone"),
  }
}

export async function lookupVisitor(h: Headers): Promise<VisitorInfo | null> {
  const ip = getClientIp(h)
  // Locally `ip` is empty, so ipinfo resolves the dev machine's own public IP
  const token = process.env.IPINFO_TOKEN || "febca1646e0805"
  try {
    const res = await fetch(`https://ipinfo.io/${ip ? `${ip}/` : ""}json?token=${token}`, {
      // Per-IP cache: repeat lookups from the same visitor don't spend ipinfo quota
      next: { revalidate: ip ? 3600 : 0 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) throw new Error(`ipinfo ${res.status}`)
    const d = await res.json()
    const [lat, lon] = typeof d.loc === "string" ? d.loc.split(",").map(Number) : [NaN, NaN]
    return {
      ip: d.ip ?? (ip || null),
      hostname: d.hostname ?? null,
      city: d.city ?? null,
      region: d.region ?? null,
      country: d.country ?? null,
      postal: d.postal ?? null,
      lat: Number.isFinite(lat) ? lat : null,
      lon: Number.isFinite(lon) ? lon : null,
      org: d.org ?? null,
      timezone: d.timezone ?? null,
    }
  } catch (error) {
    console.error("ipinfo lookup failed:", error instanceof Error ? error.message : error)
    return fromVercelHeaders(h, ip)
  }
}
