import { NextResponse } from "next/server"

// Proxies CoinGecko for the terminal's `xrp` command.
// The CDN caches the response for 60s, so traffic spikes cost ~1 upstream call per minute
// and visitors never hit CoinGecko's per-IP rate limit directly.
export const dynamic = "force-dynamic"

const CG = "https://api.coingecko.com/api/v3"

export async function GET() {
  try {
    const [ohlcRes, priceRes] = await Promise.all([
      fetch(`${CG}/coins/ripple/ohlc?vs_currency=usd&days=1`, { next: { revalidate: 60 } }),
      fetch(
        `${CG}/simple/price?ids=ripple&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`,
        { next: { revalidate: 60 } },
      ),
    ])

    if (!ohlcRes.ok || !priceRes.ok) {
      throw new Error(`upstream ${ohlcRes.status}/${priceRes.status}`)
    }

    const ohlc = (await ohlcRes.json()) as [number, number, number, number, number][]
    const price = (await priceRes.json())?.ripple

    if (!Array.isArray(ohlc) || ohlc.length < 2 || typeof price?.usd !== "number") {
      throw new Error("unexpected upstream payload")
    }

    return NextResponse.json(
      {
        price: price.usd,
        change24h: price.usd_24h_change ?? 0,
        volume24h: price.usd_24h_vol ?? 0,
        marketCap: price.usd_market_cap ?? 0,
        candles: ohlc,
        fetchedAt: Date.now(),
      },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    )
  } catch (error) {
    console.error("XRP proxy failed:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: "Market data unavailable" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    )
  }
}
