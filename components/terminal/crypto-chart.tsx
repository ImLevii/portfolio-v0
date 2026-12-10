"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"

export type Candle = [number, number, number, number, number] // time, open, high, low, close

export type CoinSnapshot = {
  symbol: string
  name: string
  price: number
  change24h: number
  volume24h: number
  marketCap: number
  candles: Candle[]
  fetchedAt: number
}

// TradingView-style palette, tuned to sit inside the red/black terminal
const UP = "#26a69a"
const DOWN = "#ef5350"
const GRID = "rgba(255,255,255,0.05)"
const AXIS_TEXT = "#6b7280"
const LEGEND_TEXT = "#d1d4dc"
const BORDER = "rgba(255,255,255,0.08)"
const TAG_BG = "#2a2e39"

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 })
const thousands = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const fmtPrice = (p: number) =>
  p >= 1000 ? thousands.format(p) : p >= 100 ? p.toFixed(2) : p >= 1 ? p.toFixed(4) : p.toFixed(5)
const fmtTime = (t: number) =>
  new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })

// "Nice" axis ticks (1/2/5 × 10^n steps)
function niceTicks(min: number, max: number, count: number) {
  const span = max - min || 1
  const raw = span / count
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const norm = raw / mag
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag
  const ticks: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) ticks.push(+v.toFixed(10))
  return ticks
}

const COIN_GLYPHS: Record<string, string> = { XRP: "✕", BTC: "₿", ETH: "Ξ", SOL: "◎", DOGE: "Ð", ADA: "₳", LTC: "Ł" }

export function CryptoChart({ data }: { data: CoinSnapshot }) {
  const pair = `${data.symbol}USD`
  const wrapRef = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/:/g, "")
  const [width, setWidth] = useState(0)
  const [mode, setMode] = useState<"candles" | "line">("candles")
  const [hover, setHover] = useState<{ i: number; y: number } | null>(null)

  // Render at real pixel width (no viewBox stretching) so text and candles stay crisp
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const compactLayout = width > 0 && width < 420
  const H = compactLayout ? 170 : 210
  // Wider price axis for 5+ digit prices like "48,922.00"
  const axisW = (compactLayout ? 52 : 60) + (data.price >= 10000 ? 8 : 0)
  const timeH = 20
  const padTop = 30 // room for the OHLC legend
  const padLeft = 4
  const plotW = Math.max(0, width - axisW - padLeft)
  const plotH = H - timeH - padTop

  const candles = data.candles
  const n = candles.length

  const geo = useMemo(() => {
    let lo = Infinity
    let hi = -Infinity
    for (const [, , h, l] of candles) {
      if (l < lo) lo = l
      if (h > hi) hi = h
    }
    const pad = (hi - lo) * 0.08 || hi * 0.01
    const min = lo - pad
    const max = hi + pad
    const slot = plotW / n
    const x = (i: number) => padLeft + slot * (i + 0.5)
    const y = (p: number) => padTop + plotH - ((p - min) / (max - min)) * plotH
    const yToPrice = (py: number) => min + ((padTop + plotH - py) / plotH) * (max - min)
    return { lo, hi, min, max, slot, x, y, yToPrice }
  }, [candles, n, plotW, plotH])

  const priceTicks = useMemo(
    () => niceTicks(geo.min, geo.max, compactLayout ? 3 : 4),
    [geo.min, geo.max, compactLayout],
  )
  const timeEvery = Math.max(1, Math.round(n / (compactLayout ? 3 : 5)))

  const last = candles[n - 1]
  const active = hover ? candles[hover.i] : last
  const activeUp = active[4] >= active[1]
  const activeChange = active[4] - active[1]
  const activeChangePct = (activeChange / active[1]) * 100
  const dayUp = data.change24h >= 0
  const lastUp = last[4] >= last[1]
  const lineColor = dayUp ? UP : DOWN
  const lastY = geo.y(data.price)

  const linePath = candles
    .map((c, i) => `${i ? "L" : "M"}${geo.x(i).toFixed(1)},${geo.y(c[4]).toFixed(1)}`)
    .join(" ")
  const areaPath = `${linePath} L${geo.x(n - 1).toFixed(1)},${padTop + plotH} L${geo.x(0).toFixed(1)},${padTop + plotH} Z`

  const onPointer = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (px < padLeft || px > padLeft + plotW) return setHover(null)
    const i = Math.min(n - 1, Math.max(0, Math.floor((px - padLeft) / geo.slot)))
    setHover({ i, y: Math.min(padTop + plotH, Math.max(padTop, py)) })
  }

  const stats = [
    { label: "24h High", value: `$${fmtPrice(geo.hi)}`, color: UP },
    { label: "24h Low", value: `$${fmtPrice(geo.lo)}`, color: DOWN },
    { label: "Volume", value: `$${compact.format(data.volume24h)}`, color: LEGEND_TEXT },
    { label: "Mkt Cap", value: `$${compact.format(data.marketCap)}`, color: LEGEND_TEXT },
  ]

  return (
    <div
      className="crypto-chart w-full max-w-[640px] overflow-hidden rounded-lg font-mono not-italic"
      style={{
        background: "linear-gradient(180deg, rgba(19,23,34,0.96) 0%, rgba(10,10,14,0.96) 100%)",
        border: `1px solid ${BORDER}`,
        boxShadow: "0 0 0 1px rgba(239,68,68,0.08), 0 12px 32px -12px rgba(0,0,0,0.8)",
        textShadow: "none",
      }}
    >
      {/* Header: symbol, price, change, mode toggle */}
      <div
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2.5"
        style={{ borderBottom: `1px solid ${BORDER}` }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white"
            style={{ background: "linear-gradient(135deg, #23292f 0%, #000 100%)", border: "1px solid rgba(255,255,255,0.15)" }}
            aria-hidden="true"
          >
            {COIN_GLYPHS[data.symbol] ?? data.symbol[0]}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[12px] font-bold tracking-wide" style={{ color: LEGEND_TEXT }}>
              {pair}
              <span className="rounded px-1 py-px text-[9px] font-semibold" style={{ background: TAG_BG, color: AXIS_TEXT }}>
                30m
              </span>
            </div>
            <div className="text-[9px] tracking-wide" style={{ color: AXIS_TEXT }}>
              {data.name} / U.S. Dollar · CoinGecko
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[15px] font-bold leading-none tabular-nums" style={{ color: "#f8fafc" }}>
              ${fmtPrice(data.price)}
            </div>
            <div className="mt-1 text-[10px] font-semibold tabular-nums" style={{ color: lineColor }}>
              {dayUp ? "+" : ""}
              {data.change24h.toFixed(2)}% <span style={{ color: AXIS_TEXT }}>24h</span>
            </div>
          </div>
          <div className="flex rounded-md p-0.5" style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${BORDER}` }}>
            {(["candles", "line"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setMode(m)
                }}
                className="rounded px-2 py-1 text-[9px] font-semibold uppercase tracking-wider transition-colors"
                style={{
                  background: mode === m ? TAG_BG : "transparent",
                  color: mode === m ? LEGEND_TEXT : AXIS_TEXT,
                }}
                aria-pressed={mode === m}
              >
                {m === "candles" ? "Candles" : "Line"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div ref={wrapRef} className="relative w-full" style={{ height: H }}>
        {width > 0 && (
          <>
            {/* OHLC legend (TradingView-style, follows the crosshair) */}
            <div
              className="pointer-events-none absolute left-2 top-1.5 z-10 flex flex-wrap items-center gap-x-2 text-[9px] sm:text-[10px] tabular-nums"
              style={{ color: AXIS_TEXT }}
            >
              {!compactLayout && (
                <span style={{ color: AXIS_TEXT }}>{fmtTime(active[0])}</span>
              )}
              {(["O", "H", "L", "C"] as const).map((k, idx) => (
                <span key={k}>
                  {k} <span style={{ color: activeUp ? UP : DOWN }}>{fmtPrice(active[idx + 1])}</span>
                </span>
              ))}
              <span style={{ color: activeUp ? UP : DOWN }}>
                {activeChange >= 0 ? "+" : ""}
                {activeChangePct.toFixed(2)}%
              </span>
            </div>

            <svg
              width={width}
              height={H}
              className="block select-none"
              style={{ touchAction: "pan-y" }}
              onPointerMove={onPointer}
              onPointerDown={onPointer}
              onPointerLeave={() => setHover(null)}
              role="img"
              aria-label={`${data.symbol}/USD 24 hour chart, last price ${fmtPrice(data.price)} dollars`}
            >
              <defs>
                <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
                </linearGradient>
                <clipPath id={`${uid}-plot`}>
                  <rect x={padLeft} y={padTop} width={plotW} height={plotH} />
                </clipPath>
              </defs>

              {/* Watermark */}
              <text
                x={padLeft + plotW / 2}
                y={padTop + plotH / 2 + 10}
                textAnchor="middle"
                fontSize={compactLayout ? 26 : 34}
                fontWeight={800}
                fill="rgba(255,255,255,0.025)"
                fontFamily="inherit"
              >
                {pair}
              </text>

              {/* Grid + right price axis */}
              {priceTicks.map((p) => {
                const gy = geo.y(p)
                return (
                  <g key={p}>
                    <line x1={padLeft} x2={padLeft + plotW} y1={gy} y2={gy} stroke={GRID} />
                    <text x={padLeft + plotW + 6} y={gy + 3} fontSize={9} fill={AXIS_TEXT} fontFamily="inherit">
                      {fmtPrice(p)}
                    </text>
                  </g>
                )
              })}
              {candles.map((c, i) =>
                i % timeEvery === 0 && i > 0 ? (
                  <g key={c[0]}>
                    <line x1={geo.x(i)} x2={geo.x(i)} y1={padTop} y2={padTop + plotH} stroke={GRID} />
                    <text x={geo.x(i)} y={H - 6} fontSize={9} fill={AXIS_TEXT} textAnchor="middle" fontFamily="inherit">
                      {fmtTime(c[0])}
                    </text>
                  </g>
                ) : null,
              )}
              <line x1={padLeft + plotW} x2={padLeft + plotW} y1={0} y2={H} stroke={BORDER} />
              <line x1={0} x2={width} y1={padTop + plotH} y2={padTop + plotH} stroke={BORDER} />

              {/* Series */}
              <g clipPath={`url(#${uid}-plot)`}>
                {mode === "line" ? (
                  <>
                    <path d={areaPath} fill={`url(#${uid}-area)`} />
                    <path d={linePath} fill="none" stroke={lineColor} strokeWidth={1.75} strokeLinejoin="round" />
                  </>
                ) : (
                  candles.map((c, i) => {
                    const [, o, h, l, cl] = c
                    const up = cl >= o
                    const color = up ? UP : DOWN
                    const cx = geo.x(i)
                    const bw = Math.max(1, geo.slot * 0.62)
                    const top = geo.y(Math.max(o, cl))
                    const bh = Math.max(1, Math.abs(geo.y(o) - geo.y(cl)))
                    const dim = hover && hover.i !== i ? 0.55 : 1
                    return (
                      <g key={c[0]} opacity={dim}>
                        <line x1={cx} x2={cx} y1={geo.y(h)} y2={geo.y(l)} stroke={color} strokeWidth={1} />
                        <rect x={cx - bw / 2} y={top} width={bw} height={bh} fill={color} rx={bw > 4 ? 1 : 0} />
                      </g>
                    )
                  })
                )}
              </g>

              {/* Last price line + axis tag */}
              <line
                x1={padLeft}
                x2={padLeft + plotW}
                y1={lastY}
                y2={lastY}
                stroke={lastUp ? UP : DOWN}
                strokeDasharray="2 3"
                strokeOpacity={0.7}
              />
              <rect x={padLeft + plotW + 1} y={lastY - 8} width={axisW - 2} height={16} rx={2} fill={lastUp ? UP : DOWN} />
              <text
                x={padLeft + plotW + 6}
                y={lastY + 3.5}
                fontSize={9}
                fontWeight={700}
                fill="#fff"
                fontFamily="inherit"
              >
                {fmtPrice(data.price)}
              </text>

              {/* Crosshair */}
              {hover && (
                <g pointerEvents="none">
                  <line
                    x1={geo.x(hover.i)}
                    x2={geo.x(hover.i)}
                    y1={padTop}
                    y2={padTop + plotH}
                    stroke="rgba(209,212,220,0.45)"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1={padLeft}
                    x2={padLeft + plotW}
                    y1={hover.y}
                    y2={hover.y}
                    stroke="rgba(209,212,220,0.45)"
                    strokeDasharray="4 4"
                  />
                  <rect x={padLeft + plotW + 1} y={hover.y - 8} width={axisW - 2} height={16} rx={2} fill={TAG_BG} />
                  <text x={padLeft + plotW + 6} y={hover.y + 3.5} fontSize={9} fill={LEGEND_TEXT} fontFamily="inherit">
                    {fmtPrice(geo.yToPrice(hover.y))}
                  </text>
                  {(() => {
                    const tx = Math.min(padLeft + plotW - 22, Math.max(padLeft + 22, geo.x(hover.i)))
                    return (
                      <>
                        <rect x={tx - 22} y={padTop + plotH + 2} width={44} height={15} rx={2} fill={TAG_BG} />
                        <text x={tx} y={padTop + plotH + 12.5} fontSize={9} fill={LEGEND_TEXT} textAnchor="middle" fontFamily="inherit">
                          {fmtTime(candles[hover.i][0])}
                        </text>
                      </>
                    )
                  })()}
                </g>
              )}
            </svg>
          </>
        )}
      </div>

      {/* Footer stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ borderTop: `1px solid ${BORDER}` }}>
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`px-3 py-2 border-white/[0.08] ${i % 2 === 0 ? "border-r" : ""} ${i === 1 ? "sm:border-r" : ""} ${i >= 2 ? "border-t sm:border-t-0" : ""}`}
          >
            <div className="text-[8px] uppercase tracking-[0.12em]" style={{ color: AXIS_TEXT }}>
              {s.label}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold tabular-nums" style={{ color: s.color }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
