import { NextResponse } from "next/server"
import { lookupVisitor } from "@/lib/visitor"

// Terminal `dox` command: shows visitors what any site can see about them.
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const info = await lookupVisitor(request.headers)
  if (!info) {
    return NextResponse.json({ error: "Lookup unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } })
  }
  // Per-visitor data: never cache at the CDN
  return NextResponse.json(info, { headers: { "Cache-Control": "private, no-store" } })
}
