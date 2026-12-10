import { NextResponse } from "next/server"

// Proxies CoinGecko for the terminal's `chart <coin>` command.
// Allowlisted coins only, and the CDN caches each coin's response for 60s, so traffic
// spikes cost ~1 upstream call per coin per minute and visitors never hit CoinGecko's
// per-IP rate limit directly.
export const dynamic = "force-dynamic"

const CG = "https://api.coingecko.com/api/v3"

const COINS: Record<string, { id: string; symbol: string; name: string }> = {
  xrp: { id: "ripple", symbol: "XRP", name: "XRP" },
  xlm: { id: "stellar", symbol: "XLM", name: "Stellar" },
  xdc: { id: "xdce-crowd-sale", symbol: "XDC", name: "XDC Network" },
  hbar: { id: "hedera-hashgraph", symbol: "HBAR", name: "Hedera" },
  btc: { id: "bitcoin", symbol: "BTC", name: "Bitcoin" },
}

// Last good payload per coin (per warm instance). CoinGecko's free tier rate-limits
// shared egress IPs, so on a 429 we serve slightly stale data instead of an error.
const lastGood = new Map<string, { body: Record<string, unknown>; at: number }>()
const STALE_LIMIT_MS = 60 * 60 * 1000

export async function GET(request: Request) {
  const key = (new URL(request.url).searchParams.get("coin") || "xrp").toLowerCase()
  const coin = COINS[key]
  if (!coin) {
    return NextResponse.json(
      { error: `Unknown coin. Try: ${Object.keys(COINS).join(", ")}` },
      { status: 400, headers: { "Cache-Control": "public, s-maxage=3600" } },
    )
  }

  try {
    const [ohlcRes, priceRes] = await Promise.all([
      fetch(`${CG}/coins/${coin.id}/ohlc?vs_currency=usd&days=1`, { next: { revalidate: 60 } }),
      fetch(
        `${CG}/simple/price?ids=${coin.id}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true`,
        { next: { revalidate: 60 } },
      ),
    ])

    if (!ohlcRes.ok || !priceRes.ok) {
      throw new Error(`upstream ${ohlcRes.status}/${priceRes.status}`)
    }

    const ohlc = (await ohlcRes.json()) as [number, number, number, number, number][]
    const price = (await priceRes.json())?.[coin.id]

    if (!Array.isArray(ohlc) || ohlc.length < 2 || typeof price?.usd !== "number") {
      throw new Error("unexpected upstream payload")
    }

    const body = {
        symbol: coin.symbol,
        name: coin.name,
        price: price.usd,
        change24h: price.usd_24h_change ?? 0,
        volume24h: price.usd_24h_vol ?? 0,
        marketCap: price.usd_market_cap ?? 0,
        candles: ohlc,
        fetchedAt: Date.now(),
    }
    lastGood.set(key, { body, at: Date.now() })
    return NextResponse.json(body, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    })
  } catch (error) {
    console.error(`${coin.symbol} proxy failed:`, error instanceof Error ? error.message : error)
    const cached = lastGood.get(key)
    if (cached && Date.now() - cached.at < STALE_LIMIT_MS) {
      return NextResponse.json(cached.body, { headers: { "Cache-Control": "public, s-maxage=15" } })
    }
    return NextResponse.json(
      { error: "Market data rate-limited, try again in a minute" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    )
  }
}
