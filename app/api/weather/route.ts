import { NextResponse } from "next/server"
import { lookupVisitor } from "@/lib/visitor"

// Terminal `weather [city]` command. Open-Meteo is free and keyless.
export const dynamic = "force-dynamic"

const IMPERIAL = new Set(["US", "LR", "MM"])

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 80)

  try {
    let place: { name: string; region: string | null; country: string | null; lat: number; lon: number }

    if (q) {
      const geo = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en`,
        { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) },
      ).then((r) => r.json())
      const hit = geo?.results?.[0]
      if (!hit) {
        return NextResponse.json({ error: `No place found for "${q}"` }, { status: 404, headers: { "Cache-Control": "no-store" } })
      }
      place = { name: hit.name, region: hit.admin1 ?? null, country: hit.country_code ?? null, lat: hit.latitude, lon: hit.longitude }
    } else {
      const v = await lookupVisitor(request.headers)
      if (!v || v.lat == null || v.lon == null) {
        return NextResponse.json(
          { error: "Couldn't detect your location. Try: weather <city>" },
          { status: 404, headers: { "Cache-Control": "no-store" } },
        )
      }
      place = { name: v.city || "Your location", region: v.region, country: v.country, lat: v.lat, lon: v.lon }
    }

    const imperial = IMPERIAL.has(place.country || "")
    // Round coords so nearby visitors share the cached upstream response
    const lat = place.lat.toFixed(2)
    const lon = place.lon.toFixed(2)
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
      `&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=4&timezone=auto` +
      (imperial ? `&temperature_unit=fahrenheit&wind_speed_unit=mph` : `&wind_speed_unit=kmh`)
    const wx = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(5000) }).then((r) => {
      if (!r.ok) throw new Error(`open-meteo ${r.status}`)
      return r.json()
    })

    return NextResponse.json(
      {
        place,
        units: { temp: imperial ? "°F" : "°C", wind: imperial ? "mph" : "km/h" },
        current: {
          temp: wx.current.temperature_2m,
          feels: wx.current.apparent_temperature,
          humidity: wx.current.relative_humidity_2m,
          wind: wx.current.wind_speed_10m,
          code: wx.current.weather_code,
          isDay: wx.current.is_day === 1,
        },
        daily: (wx.daily.time as string[]).map((date, i) => ({
          date,
          max: wx.daily.temperature_2m_max[i],
          min: wx.daily.temperature_2m_min[i],
          code: wx.daily.weather_code[i],
        })),
      },
      { headers: { "Cache-Control": q ? "public, s-maxage=600" : "private, no-store" } },
    )
  } catch (error) {
    console.error("weather failed:", error instanceof Error ? error.message : error)
    return NextResponse.json({ error: "Weather service unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } })
  }
}
