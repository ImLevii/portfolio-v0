import { db } from "@/lib/db"

// Homepage screenshot of a project's live site, used as its card image when the site is online.
//
// - Keyed by project id (not an arbitrary URL), so this can't be used as an open screenshot proxy.
// - `version` is the project's updatedAt timestamp: editing a project (e.g. its Live URL) changes the
//   path, so the CDN fetches a fresh snapshot instead of serving the old one.
// - The CDN caches each snapshot for a day, so Microlink is called roughly once per project per
//   region per day. The free tier allows ~50/day; set MICROLINK_API_KEY for the pro tier.
export const dynamic = "force-dynamic"

const DAY = 60 * 60 * 24

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; version: string }> }) {
  const { id } = await params

  const project = await db.project
    .findUnique({ where: { id }, select: { liveUrl: true } })
    .catch(() => null)

  let target: URL | null = null
  try {
    target = project?.liveUrl ? new URL(project.liveUrl) : null
  } catch {}
  if (!target || !["http:", "https:"].includes(target.protocol)) {
    return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, s-maxage=3600" } })
  }

  const key = process.env.MICROLINK_API_KEY
  const qs = new URLSearchParams({
    url: target.href,
    screenshot: "true",
    meta: "false",
    "viewport.width": "1280",
    "viewport.height": "800",
    "viewport.deviceScaleFactor": "1",
    "screenshot.type": "jpeg",
    waitForTimeout: "1500",
  })

  try {
    const meta = await fetch(`${key ? "https://pro.microlink.io" : "https://api.microlink.io"}/?${qs}`, {
      headers: key ? { "x-api-key": key } : undefined,
      cache: "no-store", // never persist a rate-limit/error response; the CDN caches our success response
      signal: AbortSignal.timeout(25000),
    })
    const json = await meta.json().catch(() => null)
    const shotUrl: string | undefined = json?.data?.screenshot?.url
    if (!meta.ok || json?.status !== "success" || !shotUrl) {
      throw new Error(`microlink ${meta.status} ${json?.code ?? ""}`.trim())
    }

    const img = await fetch(shotUrl, { cache: "no-store", signal: AbortSignal.timeout(15000) })
    if (!img.ok || !img.body) throw new Error(`screenshot download ${img.status}`)

    return new Response(img.body, {
      headers: {
        "Content-Type": img.headers.get("content-type") || "image/jpeg",
        "Cache-Control": `public, max-age=${DAY}, s-maxage=${DAY}, stale-while-revalidate=${DAY * 7}`,
      },
    })
  } catch (error) {
    console.error(`Snapshot failed for ${target.host}:`, error instanceof Error ? error.message : error)
    // Short negative cache: the card falls back to its default image, and we retry soon
    return new Response("Snapshot unavailable", { status: 503, headers: { "Cache-Control": "public, s-maxage=300" } })
  }
}
