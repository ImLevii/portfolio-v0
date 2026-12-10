"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useIsMobile } from "@/hooks/use-is-mobile"
import { CryptoChart, type CoinSnapshot } from "@/components/terminal/crypto-chart"
import {
  COMMANDS, COIN_KEYS, SECTIONS, HELP_TEXT, ABOUT_TEXT, SKILLS_TEXT, CONTACT_TEXT,
  FILES, LS_TEXT, LS_ALL_TEXT, JOKES, HACK_STEPS, sudoText, suggest,
  neofetchText, doxText, weatherText, type VisitorInfo, type WeatherData,
} from "@/components/terminal/commands"

interface TerminalEffectProps {
  commands?: string[]
  typingSpeed?: number
  cursorBlinkSpeed?: number
  className?: string
  geo?: {
    ip?: string
    city?: string
    region?: string
    country?: string
    privacy?: any
  }
}

const MATRIX_CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

const DEFAULT_COMMANDS = [
  "Welcome to Levi's Portfolio",
  "",
  "npm install portfolio",
  "Initializing developer profile...",
  "Loading skills and experience...",
  "Importing creative solutions...",
  "export default function Developer() {",
  "  return (",
  "    <FullStackDeveloper",
  "      frontend={['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Three.js']}",
  "      backend={['Node.js', 'Express.js', 'MongoDB', 'GraphQL', 'MySQL/Prisma']}",
  '      passion="Building modern web experiences"',
  "    />",
  "  )",
  "}",
  "Looking to collaborate? Contact me below.",
]

// Lines matching this marker render an inline price chart instead of text
const CHART_MARKER = /^\u0000chart:(\w+)$/

// Typewriter queue segment for async command output
type TypeSeg = { text: string; chunk?: number; delay?: number; pauseAfter?: number; onDone?: () => void }

// Custom Demo Icon Component
const DemoIcon = ({ isActive }: { isActive: boolean }) => {
  return (
    <div className="relative w-4 h-4">
      {/* Main terminal screen */}
      <div
        className="absolute inset-0 rounded-sm border border-current"
        style={{
          color: isActive ? '#ef4444' : '#64748b',
          backgroundColor: isActive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(100, 116, 139, 0.1)',
          boxShadow: isActive
            ? '0 0 8px rgba(239, 68, 68, 0.6), inset 0 0 4px rgba(239, 68, 68, 0.2)'
            : '0 0 4px rgba(100, 116, 139, 0.3), inset 0 0 2px rgba(100, 116, 139, 0.1)'
        }}
      />

      {/* Terminal header */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-sm"
        style={{
          backgroundColor: isActive ? 'rgba(239, 68, 68, 0.3)' : 'rgba(100, 116, 139, 0.2)',
          borderBottom: `1px solid ${isActive ? 'rgba(239, 68, 68, 0.5)' : 'rgba(100, 116, 139, 0.3)'}`
        }}
      />

      {/* Terminal dots */}
      <div className="absolute top-0.5 left-1 flex gap-0.5">
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#ef4444' : '#64748b' }}
        />
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#ef4444' : '#64748b' }}
        />
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#ef4444' : '#64748b' }}
        />
      </div>

      {/* Terminal content lines */}
      <div className="absolute top-2 left-1 right-1 space-y-0.5">
        <div
          className="h-0.5 rounded-full"
          style={{
            backgroundColor: isActive ? 'rgba(239, 68, 68, 0.6)' : 'rgba(100, 116, 139, 0.4)',
            width: '60%'
          }}
        />
        <div
          className="h-0.5 rounded-full"
          style={{
            backgroundColor: isActive ? 'rgba(239, 68, 68, 0.6)' : 'rgba(100, 116, 139, 0.4)',
            width: '80%'
          }}
        />
        <div
          className="h-0.5 rounded-full"
          style={{
            backgroundColor: isActive ? 'rgba(239, 68, 68, 0.6)' : 'rgba(100, 116, 139, 0.4)',
            width: '40%'
          }}
        />
      </div>

      {/* Cursor blink effect */}
      {isActive && (
        <motion.div
          className="absolute bottom-1 left-1 w-0.5 h-0.5"
          style={{ backgroundColor: '#ef4444' }}
          animate={{
            opacity: [1, 0, 1],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      )}

      {/* Glow effect for active state */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-sm opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(239, 68, 68, 0.4), transparent)',
            filter: 'blur(1px)'
          }}
        />
      )}
    </div>
  )
}

// Custom Interactive Icon Component
const InteractiveIcon = ({ isActive }: { isActive: boolean }) => {
  return (
    <div className="relative w-4 h-4">
      {/* Main terminal screen */}
      <div
        className="absolute inset-0 rounded-sm border border-current"
        style={{
          color: isActive ? '#22c55e' : '#64748b',
          backgroundColor: isActive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(100, 116, 139, 0.1)',
          boxShadow: isActive
            ? '0 0 8px rgba(34, 197, 94, 0.6), inset 0 0 4px rgba(34, 197, 94, 0.2)'
            : '0 0 4px rgba(100, 116, 139, 0.3), inset 0 0 2px rgba(100, 116, 139, 0.1)'
        }}
      />

      {/* Terminal header */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-sm"
        style={{
          backgroundColor: isActive ? 'rgba(34, 197, 94, 0.3)' : 'rgba(100, 116, 139, 0.2)',
          borderBottom: `1px solid ${isActive ? 'rgba(34, 197, 94, 0.5)' : 'rgba(100, 116, 139, 0.3)'}`
        }}
      />

      {/* Terminal dots */}
      <div className="absolute top-0.5 left-1 flex gap-0.5">
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#22c55e' : '#64748b' }}
        />
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#22c55e' : '#64748b' }}
        />
        <div
          className="w-0.5 h-0.5 rounded-full"
          style={{ backgroundColor: isActive ? '#22c55e' : '#64748b' }}
        />
      </div>

      {/* Interactive prompt */}
      <div className="absolute top-2 left-1 right-1">
        <div className="flex items-center gap-0.5">
          <span
            className="text-[4px] font-bold"
            style={{ color: isActive ? '#22c55e' : '#64748b' }}
          >
            $
          </span>
          <motion.div
            className="w-0.5 h-1"
            style={{ backgroundColor: isActive ? '#22c55e' : '#64748b' }}
            animate={isActive ? {
              opacity: [1, 0, 1],
              scale: [1, 1.2, 1],
            } : {
              opacity: 0.5
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        </div>
      </div>

      {/* Glow effect for active state */}
      {isActive && (
        <div
          className="absolute inset-0 rounded-sm opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(34, 197, 94, 0.4), transparent)',
            filter: 'blur(1px)'
          }}
        />
      )}
    </div>
  )
}

export default function TerminalEffect({
  commands = DEFAULT_COMMANDS,
  typingSpeed = 50,
  cursorBlinkSpeed = 530,
  className = "",
  geo,
}: TerminalEffectProps) {
  const [displayedText, setDisplayedText] = useState("")
  const [currentCommandIndex, setCurrentCommandIndex] = useState(0)
  const [currentCharIndex, setCurrentCharIndex] = useState(0)
  const [showCommands, setShowCommands] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [currentTime, setCurrentTime] = useState("")
  const [currentDate, setCurrentDate] = useState("")
  const [isClient, setIsClient] = useState(false)
  const [isInteractive, setIsInteractive] = useState(false)
  const [userInput, setUserInput] = useState("")
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [showMatrix, setShowMatrix] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const [systemLoad, setSystemLoad] = useState(24)
  const [networkStatus, setNetworkStatus] = useState('online')
  const [memoryUsage, setMemoryUsage] = useState(41)
  const [cpuUsage, setCpuUsage] = useState(18)
  const [manualModeSwitch, setManualModeSwitch] = useState(false)
  const [charts, setCharts] = useState<Record<string, CoinSnapshot>>({})
  const [visibleLines, setVisibleLines] = useState(30)
  const prevScrollHeight = useRef<number | null>(null)
  const stickToBottomRef = useRef(true)
  const contentRef = useRef<HTMLDivElement>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particleCanvasRef = useRef<HTMLCanvasElement>(null)
  const circuitCanvasRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const handleModeSwitchRef = useRef<(() => void) | null>(null)

  // Use custom hook for mobile detection
  const isMobile = useIsMobile()
  // Particles live in a ref - they're drawn to canvas, so React never needs to re-render for them
  const particlesRef = useRef<Array<{ id: number, x: number, y: number, vx: number, vy: number, life: number, type: string }>>([])

  // Client-side only initialization
  useEffect(() => {
    setIsClient(true)
    setCurrentTime(new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    }))
    setCurrentDate(new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    }).toUpperCase())

    // Start demo after 2 seconds
    const demoTimeout = setTimeout(() => {
      setShowCommands(true)
    }, 2000)

    // Simulated system metrics: gentle random walk instead of jumping 0-100% every tick
    const drift = (v: number, min: number, max: number, step: number) =>
      Math.min(max, Math.max(min, v + (Math.random() - 0.5) * step * 2))
    const systemInterval = setInterval(() => {
      if (document.hidden) return
      setCpuUsage(v => drift(v, 4, 85, 9))
      setMemoryUsage(v => drift(v, 30, 78, 3))
      setSystemLoad(v => drift(v, 8, 80, 6))
    }, 2000)

    // Real connectivity instead of a random 30% "offline" flicker
    const syncNetwork = () => setNetworkStatus(navigator.onLine ? 'online' : 'offline')
    syncNetwork()
    window.addEventListener('online', syncNetwork)
    window.addEventListener('offline', syncNetwork)

    return () => {
      clearTimeout(demoTimeout)
      clearInterval(systemInterval)
      window.removeEventListener('online', syncNetwork)
      window.removeEventListener('offline', syncNetwork)
    }
  }, [])

  // Update time every second
  useEffect(() => {
    if (!isClient) return

    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      }))
      setCurrentDate(new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      }).toUpperCase())
    }, 1000)

    return () => clearInterval(interval)
  }, [isClient])

  // Enhanced Matrix animation setup
  useEffect(() => {
    // Disable on mobile for performance
    if (isMobile || !showMatrix) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Use device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1
    // Responsive font size and density
    const fontSize = isMobile ? 20 : 14
    const frameInterval = isMobile ? 50 : 33 // 20fps on mobile, 30fps on desktop

    const resizeCanvas = () => {
      // Set canvas size for device pixel ratio
      canvas.width = Math.floor(canvas.offsetWidth * dpr)
      canvas.height = Math.floor(canvas.offsetHeight * dpr)
      ctx.setTransform(1, 0, 0, 1, 0, 0) // Reset transform
      ctx.scale(dpr, dpr)
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Calculate columns based on font size and density
    const columns = Math.floor(canvas.offsetWidth / fontSize)
    const drops: number[] = Array(columns).fill(1)
    const speeds: number[] = Array(columns).fill(0).map(() => (isMobile ? Math.random() * 1.2 + 0.3 : Math.random() * 2 + 0.5))
    const opacities: number[] = Array(columns).fill(0).map(() => Math.random() * 0.8 + 0.2)

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.08)'
      ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)

      for (let i = 0; i < drops.length; i++) {
        const text = MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize
        // Create gradient for each character
        const gradient = ctx.createLinearGradient(x, y - fontSize, x, y + fontSize)
        gradient.addColorStop(0, `rgba(255, 0, 0, ${opacities[i] * 0.3})`)
        gradient.addColorStop(0.5, `rgba(255, 0, 0, ${opacities[i]})`)
        gradient.addColorStop(1, `rgba(255, 0, 0, ${opacities[i] * 0.3})`)
        ctx.fillStyle = gradient
        ctx.font = `${fontSize}px monospace`
        ctx.shadowColor = 'rgba(255, 0, 0, 0.8)'
        ctx.shadowBlur = 8
        ctx.fillText(text, x, y)
        ctx.shadowBlur = 0
        drops[i] += speeds[i]
        if (drops[i] * fontSize > canvas.height / dpr && Math.random() > 0.975) {
          drops[i] = 0
          speeds[i] = isMobile ? Math.random() * 1.2 + 0.3 : Math.random() * 2 + 0.5
          opacities[i] = Math.random() * 0.8 + 0.2
        }
      }
    }

    // Use setInterval for frame rate limiting
    const interval = setInterval(draw, frameInterval)

    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [showMatrix])

  // Enhanced particle system with multiple types
  useEffect(() => {
    const canvas = particleCanvasRef.current
    // Disable on mobile for performance
    if (isMobile || !canvas || !showParticles) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    let animationId = 0
    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      {
        const updatedParticles = particlesRef.current
          .map(particle => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            life: particle.life - 1
          }))
          .filter(particle => particle.life > 0)

        // Add new particles with variety
        if (Math.random() < 0.2) {
          const types = ['data', 'energy']
          const type = types[Math.floor(Math.random() * types.length)]
          updatedParticles.push({
            id: Date.now() + Math.random(),
            x: Math.random() * canvas.width,
            y: canvas.height + 10,
            vx: (Math.random() - 0.5) * 4,
            vy: -Math.random() * 6 - 2,
            life: Math.random() * 200 + 100,
            type
          })
        }

        particlesRef.current = updatedParticles
      }

      // Draw particles with enhanced effects
      particlesRef.current.forEach(particle => {
        const alpha = particle.life / 200
        const size = (particle.life / 200) * 4

        if (particle.type === 'data') {
          // Data particles - small dots
          const gradient = ctx.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, size)
          gradient.addColorStop(0, `rgba(255, 0, 0, ${alpha})`)
          gradient.addColorStop(1, `rgba(255, 0, 0, 0)`)

          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2)
          ctx.fill()
        } else if (particle.type === 'energy') {
          // Energy particles - lines
          ctx.strokeStyle = `rgba(255, 0, 0, ${alpha})`
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(particle.x, particle.y)
          ctx.lineTo(particle.x + particle.vx * 2, particle.y + particle.vy * 2)
          ctx.stroke()
        }
      })

      animationId = requestAnimationFrame(animateParticles)
    }

    animationId = requestAnimationFrame(animateParticles)

    return () => {
      cancelAnimationFrame(animationId)
      particlesRef.current = []
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [showParticles])

  // Circuit pattern animation
  useEffect(() => {
    const canvas = circuitCanvasRef.current
    // Disable on mobile for performance
    if (isMobile || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const start = performance.now()
    const drawCircuit = () => {
      if (document.hidden) return
      // Same rates as the old 50ms/100ms state tickers, computed from elapsed time
      const elapsed = (performance.now() - start) / 1000
      const ambientGlow = (elapsed * 0.4) % (Math.PI * 2)
      const circuitPattern = (elapsed * 0.1) % 100
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const gridSize = 30
      const cols = Math.floor(canvas.width / gridSize)
      const rows = Math.floor(canvas.height / gridSize)

      ctx.strokeStyle = `rgba(239, 68, 68, ${0.1 + Math.sin(ambientGlow) * 0.05})`
      ctx.lineWidth = 1

      // Draw circuit grid
      for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
          const x = i * gridSize
          const y = j * gridSize

          if (Math.random() > 0.7) {
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x + gridSize, y)
            ctx.stroke()
          }

          if (Math.random() > 0.7) {
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(x, y + gridSize)
            ctx.stroke()
          }
        }
      }

      // Draw animated data flow
      const flowX = (circuitPattern / 100) * canvas.width
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 + Math.sin(ambientGlow * 2) * 0.2})`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(flowX, 0)
      ctx.lineTo(flowX, canvas.height)
      ctx.stroke()
    }

    const interval = setInterval(drawCircuit, 100)

    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [isMobile])

  // Single typewriter for all interactive output. One timer, one queue: output can never
  // interleave (the old effect-driven loop double-ran under Strict Mode and garbled text).
  const typeQueueRef = useRef<TypeSeg[]>([])
  const typeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancelTyping = useCallback(() => {
    if (typeTimerRef.current) clearTimeout(typeTimerRef.current)
    typeTimerRef.current = null
    typeQueueRef.current = []
    setIsTyping(false)
  }, [])

  const typeOut = useCallback((segs: TypeSeg | TypeSeg[]) => {
    const list = Array.isArray(segs) ? segs : [segs]
    typeQueueRef.current.push(...list.map(seg => ({ ...seg })))
    if (typeTimerRef.current) return
    setIsTyping(true)
    const step = () => {
      const seg = typeQueueRef.current[0]
      if (!seg) {
        typeTimerRef.current = null
        setIsTyping(false)
        return
      }
      const piece = seg.text.slice(0, seg.chunk ?? 3)
      seg.text = seg.text.slice(piece.length)
      if (piece) setDisplayedText(prev => prev + piece)
      let wait = seg.delay ?? 10
      if (!seg.text) {
        typeQueueRef.current.shift()
        seg.onDone?.()
        wait = seg.pauseAfter ?? wait
      }
      typeTimerRef.current = setTimeout(step, wait)
    }
    step()
  }, [])

  // Instant output that still respects queue order
  const print = useCallback((text: string) => typeOut({ text, chunk: Infinity, delay: 0 }), [typeOut])

  useEffect(() => () => {
    if (typeTimerRef.current) clearTimeout(typeTimerRef.current)
  }, [])

  const compactOutput = () => (containerRef.current?.clientWidth ?? 600) < 520

  // chart <coin>: real 24h OHLC via our cached /api/crypto proxy, rendered inline
  const runChart = useCallback(async (coin: string) => {
    print(`Fetching ${coin.toUpperCase()}/USD market data...\n`)
    try {
      const res = await fetch(`/api/crypto?coin=${coin}`)
      const json = await res.json()
      if (!res.ok || !Array.isArray(json?.candles)) throw new Error(json?.error || `HTTP ${res.status}`)
      const id = Date.now().toString(36)
      setCharts(prev => ({ ...prev, [id]: json as CoinSnapshot }))
      print(`\u0000chart:${id}\n`)
    } catch {
      print(`Error: market data unavailable right now. Try again in a minute.\n`)
    }
  }, [print])

  const runDox = useCallback(async () => {
    typeOut({ text: "Resolving your public IP...\nQuerying geolocation...\n", chunk: 2, delay: 18, pauseAfter: 250 })
    try {
      const res = await fetch('/api/ipinfo', { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error)
      typeOut({ text: doxText(json as VisitorInfo) + "\n", chunk: 3, delay: 12 })
    } catch {
      print("Error: IP lookup failed. Your secrets are safe... for now.\n")
    }
  }, [typeOut, print])

  const runWeather = useCallback(async (city: string) => {
    print(city ? `Looking up weather for ${city}...\n` : "Detecting your location...\n")
    try {
      const res = await fetch(`/api/weather${city ? `?q=${encodeURIComponent(city)}` : ''}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json?.error || 'Weather unavailable')
      typeOut({ text: weatherText(json as WeatherData, compactOutput()) + "\n", chunk: 4, delay: 8 })
    } catch (e) {
      print(`Error: ${e instanceof Error && e.message ? e.message : 'weather unavailable'}\n`)
    }
  }, [typeOut, print])

  const runPing = useCallback(async () => {
    const host = window.location.host
    // Probe a CDN-served static chunk: no serverless invocation, skips middleware
    const target =
      (document.querySelector('script[src*="/_next/static/"]') as HTMLScriptElement | null)?.src || '/'
    print(`PING ${host}: 4 probes\n`)
    const times: number[] = []
    for (let i = 1; i <= 4; i++) {
      const t0 = performance.now()
      try {
        await fetch(target, { method: 'HEAD', cache: 'no-store' })
        const ms = performance.now() - t0
        times.push(ms)
        print(`reply from ${host}: seq=${i} time=${ms.toFixed(1)} ms\n`)
      } catch {
        print(`request timeout for seq=${i}\n`)
      }
      if (i < 4) await new Promise(r => setTimeout(r, 450))
    }
    const loss = Math.round(((4 - times.length) / 4) * 100)
    const stats = times.length
      ? `rtt min/avg/max = ${Math.min(...times).toFixed(1)}/${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(1)}/${Math.max(...times).toFixed(1)} ms`
      : 'no replies'
    print(`--- ${host} ping statistics ---\n4 sent, ${times.length} received, ${loss}% loss\n${stats}\n`)
  }, [print])

  const runHack = useCallback(() => {
    const desktop = !isMobile
    const hadMatrix = showMatrix
    if (desktop) setShowMatrix(true)
    const segs: TypeSeg[] = [{ text: "Initializing exploit framework...\n", chunk: 2, delay: 20, pauseAfter: 300 }]
    segs.push({ text: "[", chunk: 1, delay: 0 })
    segs.push({ text: "■".repeat(20), chunk: 1, delay: 55 })
    segs.push({ text: "] 100%\n", chunk: 10, delay: 0, pauseAfter: 250 })
    for (const step of HACK_STEPS) {
      segs.push({ text: step, chunk: 3, delay: 12, pauseAfter: 350 + Math.random() * 400 })
      segs.push({ text: " OK\n", chunk: 10, delay: 0 })
    }
    segs.push({ text: "\nACCESS GRANTED\n", chunk: 1, delay: 45, pauseAfter: 900 })
    segs.push({
      text: "...just kidding. Want the real skills behind this? Run 'contact'.\n",
      chunk: 2,
      delay: 14,
      onDone: () => { if (desktop && !hadMatrix) setShowMatrix(false) },
    })
    typeOut(segs)
  }, [isMobile, showMatrix, typeOut])

  // Handle typing animation
  useEffect(() => {
    if (!showCommands || currentCommandIndex >= commands.length || isInteractive) return

    const currentCommand = commands[currentCommandIndex]
    setIsTyping(true)

    if (currentCharIndex < currentCommand.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + currentCommand[currentCharIndex])
        setCurrentCharIndex(currentCharIndex + 1)
      }, typingSpeed)

      return () => clearTimeout(timeout)
    } else {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + "\n")
        setCurrentCommandIndex(currentCommandIndex + 1)
        setCurrentCharIndex(0)
        setIsTyping(false)
      }, typingSpeed * 10)

      return () => clearTimeout(timeout)
    }
  }, [currentCommandIndex, currentCharIndex, commands, typingSpeed, showCommands, isInteractive])

  // Reset animation after completion and switch to interactive
  useEffect(() => {
    if (currentCommandIndex >= commands.length && !isInteractive && !manualModeSwitch) {
      const resetTimeout = setTimeout(() => {
        // Restart the demo animation instead of switching to interactive
        setDisplayedText("")
        setCurrentCommandIndex(0)
        setCurrentCharIndex(0)
        setIsTyping(false)
        setShowCommands(true)
        // Reset manual mode switch to allow automatic cycling
        setManualModeSwitch(false)
      }, 3000) // Reduced delay for faster restart

      return () => clearTimeout(resetTimeout)
    }
  }, [currentCommandIndex, commands.length, isInteractive, manualModeSwitch, commands])

  // Focus input when interactive mode starts
  useEffect(() => {
    if (isInteractive && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [isInteractive])

  // Handle interactive mode
  const lastJokeRef = useRef(-1)
  const handleCommand = useCallback((raw: string, history: string[]) => {
    const [name = '', ...rest] = raw.trim().split(/\s+/)
    const cmd = name.toLowerCase()
    const args = rest.join(' ')

    if ((COIN_KEYS as readonly string[]).includes(cmd)) return runChart(cmd)

    switch (cmd) {
      case 'help': return print(HELP_TEXT + "\n")
      case 'about': return print(ABOUT_TEXT + "\n")
      case 'skills': return print(SKILLS_TEXT + "\n")
      case 'contact': return print(CONTACT_TEXT + "\n")
      case 'clear':
        cancelTyping()
        setDisplayedText("")
        setCharts({})
        setVisibleLines(30)
        return
      case 'exit': return handleModeSwitchRef.current?.()
      case 'matrix':
      case 'particles': {
        if (isMobile) return print(`${cmd} effect is available on desktop only.\n`)
        const isMatrix = cmd === 'matrix'
        const next = isMatrix ? !showMatrix : !showParticles
        if (isMatrix) setShowMatrix(next)
        else setShowParticles(next)
        return print(`${isMatrix ? 'Matrix' : 'Particle'} effect ${next ? 'enabled' : 'disabled'}\n`)
      }
      case 'chart': {
        const coin = (rest[0] || 'xrp').toLowerCase()
        if (!(COIN_KEYS as readonly string[]).includes(coin)) return print(`Unknown coin '${coin}'. Try: ${COIN_KEYS.join(', ')}\n`)
        return runChart(coin)
      }
      case 'dox': return runDox()
      case 'weather': return runWeather(args)
      case 'ping': return runPing()
      case 'hack': return runHack()
      case 'neofetch': return print(neofetchText(compactOutput()) + "\n")
      case 'date': return print(new Date().toString() + "\n")
      case 'history':
        return print(history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join("\n") + "\n")
      case 'echo': return print((args || '') + "\n")
      case 'whoami': return print("guest. But you could be my next client. Run 'contact'.\n")
      case 'pwd': return print("/home/guest/levik.dev\n")
      case 'cd': return print("cd: this is a portfolio, not a filesystem. Try 'goto <section>'.\n")
      case 'ls': {
        if (rest[0] === 'projects' || rest[0] === 'projects/') return print("Run 'goto projects' to see them live.\n")
        return print((rest.includes('-a') || rest.includes('-la') ? LS_ALL_TEXT : LS_TEXT) + "\n")
      }
      case 'cat': {
        if (!rest[0]) return print("usage: cat <file>   (run 'ls' to see files)\n")
        const file = FILES[rest[0]]
        return print((file ?? `cat: ${rest[0]}: No such file or directory`) + "\n")
      }
      case 'goto': {
        const section = (rest[0] || '').toLowerCase().replace(/^#/, '')
        if (!(SECTIONS as readonly string[]).includes(section)) return print(`usage: goto <${SECTIONS.join('|')}>\n`)
        print(`Navigating to ${section}...\n`)
        if (section === 'shop') {
          setTimeout(() => window.location.assign('/shop'), 400)
          return
        }
        setTimeout(() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' }), 300)
        return
      }
      case 'joke': {
        let i = Math.floor(Math.random() * JOKES.length)
        if (i === lastJokeRef.current) i = (i + 1) % JOKES.length
        lastJokeRef.current = i
        return typeOut({ text: JOKES[i] + "\n", chunk: 2, delay: 16 })
      }
      case 'sudo':
        if (!args) return print("usage: sudo <command>\n")
        return print(sudoText(args) + "\n")
      default: {
        const guess = suggest(cmd)
        return print(
          `command not found: ${name}.` + (guess ? ` Did you mean '${guess}'?` : " Type 'help' for available commands.") + "\n",
        )
      }
    }
  }, [showMatrix, showParticles, isMobile, print, typeOut, cancelTyping, runChart, runDox, runWeather, runPing, runHack])

  // Handle keyboard input
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (userInput.trim()) {
        const nextHistory = [...commandHistory, userInput.trim()]
        setCommandHistory(nextHistory)
        print(`\n$ ${userInput}\n`)
        handleCommand(userInput, nextHistory)
        setUserInput("")
        setHistoryIndex(-1)
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const prefix = userInput.toLowerCase().trim()
      if (!prefix) return
      if (prefix.includes(' ')) return
      const hits = COMMANDS.filter(c => c.startsWith(prefix))
      if (hits.length === 1) setUserInput(hits[0] + ' ')
      else if (hits.length > 1) print(`\n${hits.join('  ')}\n`)
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      cancelTyping()
      setDisplayedText("")
      setCharts({})
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
        setHistoryIndex(newIndex)
        setUserInput(commandHistory[newIndex])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1 >= commandHistory.length ? -1 : historyIndex + 1
        setHistoryIndex(newIndex)
        setUserInput(newIndex === -1 ? "" : commandHistory[newIndex])
      }
    }
  }, [userInput, commandHistory, historyIndex, handleCommand, print, cancelTyping])

  // Handle input change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setUserInput(e.target.value)
  }, [])

  // Enhanced text formatting with more sophisticated syntax highlighting
  const formatText = (text: string, trailing?: React.ReactNode) => {
    return text.split("\n").map((line, index) => {
      // Simple and reliable syntax highlighting
      const highlightSyntax = (text: string) => {
        // Define all patterns with their styling - REVAMPED COLORS
        const patterns = [
          { regex: /\b([A-Z][A-Za-z]{1,12}:)(?=\s|$)/g, color: '#ef4444', weight: '600' }, // Labels like "OS:" / "Email:"
          { regex: /^([A-Z][A-Z ]{3,})$/g, color: '#94a3b8', weight: '700' }, // Section headers in help
          { regex: /([█╗╔╝╚═║]+)/g, color: '#ef4444', weight: '400' }, // ASCII logo
          { regex: /\b(import|export|default|function|return|const|let|var)\b/g, color: '#ef4444', weight: '600' }, // Red for keywords
          { regex: /(['"].*?['"])/g, color: '#fbbf24', weight: '400' }, // Amber for strings
          { regex: /(\{|\}|\[|\]|\(|\))/g, color: '#a78bfa', weight: '400' }, // Purple for brackets
          { regex: /(npm install|Loading|Initializing|Importing)/g, color: '#ef4444', weight: '600' }, // Red for commands
          { regex: /(React|Next\.js|TypeScript|Tailwind CSS|Three\.js|Node\.js|Express\.js|MongoDB|GraphQL|MySQL|Prisma)/g, color: '#f87171', weight: '600' }, // Red for tech
          { regex: /(FullStackDeveloper)/g, color: '#ef4444', weight: '700' }, // Red for class names
          { regex: /(frontend|backend|passion)/g, color: '#a3a3a3', weight: '400' }, // Gray for props
          { regex: /^(\s*(?:help|clear|about|skills|contact|matrix|particles|chart|xrp|btc|eth|sol|doge|ada|ltc|dox|exit|goto|ls|cat|weather|ping|neofetch|date|history|echo|hack|joke|sudo))\b/g, color: '#ef4444', weight: '600' }, // Red for commands
          // Pink for standalone numbers only (not inside "24h", IPs, hostnames, "10/11", "21:14")
          { regex: /(?:^|[\s(-])(-?\d+(?:\.\d+)?)(?=[\s%),]|$)/g, color: '#ec4899', weight: '400' },
          { regex: /\b(true|false|null|undefined)\b/g, color: '#8b5cf6', weight: '400' } // Violet for booleans
        ]

        // Define types for better type safety
        type Match = {
          start: number
          end: number
          text: string
          color: string
          weight: string
          patternIndex: number
        }

        type ResultPart = {
          text: string
          color: string
          weight: string
        }

        // Find all matches with their positions
        const matches: Match[] = []

        patterns.forEach((pattern, patternIndex) => {
          let match
          while ((match = pattern.regex.exec(text)) !== null) {
            matches.push({
              start: match.index,
              end: match.index + match[0].length,
              text: match[0],
              color: pattern.color,
              weight: pattern.weight,
              patternIndex
            })
          }
        })

        // Sort matches by start position
        matches.sort((a, b) => a.start - b.start)

        // Remove overlapping matches (keep the first one)
        const filteredMatches: Match[] = []
        let lastEnd = 0

        matches.forEach(match => {
          if (match.start >= lastEnd) {
            filteredMatches.push(match)
            lastEnd = match.end
          }
        })

        // Create the final result
        const result: ResultPart[] = []
        let currentPos = 0

        filteredMatches.forEach(match => {
          // Add text before this match
          if (match.start > currentPos) {
            result.push({
              text: text.slice(currentPos, match.start),
              color: '#f8fafc',
              weight: '400'
            })
          }

          // Add the match
          result.push({
            text: match.text,
            color: match.color,
            weight: match.weight
          })

          currentPos = match.end
        })

        // Add remaining text
        if (currentPos < text.length) {
          result.push({
            text: text.slice(currentPos),
            color: '#f8fafc',
            weight: '400'
          })
        }

        // If no matches found, return the original text
        if (result.length === 0) {
          return [{
            text: text,
            color: '#f8fafc',
            weight: '400'
          }]
        }

        return result
      }

      const highlightedParts = highlightSyntax(line.replace(/^\$ /, ''))

      return (
        <motion.div
          key={index}
          className="terminal-line leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, delay: index * 0.1 }}
        >
          {line.startsWith('$ ') && <span style={{ color: '#ef4444', fontWeight: '700', marginRight: '0.5rem' }}>$</span>}
          {line === '' && !trailing && '\u00a0'}
          {highlightedParts.map((part, partIndex) => (
            <span
              key={partIndex}
              style={{
                color: part.color,
                fontWeight: part.weight
              }}
            >
              {part.text}
            </span>
          ))}
          {trailing}
        </motion.div>
      )
    })
  }

  // Handle mode switching
  const handleModeSwitch = useCallback(() => {
    cancelTyping()
    if (isInteractive) {
      // Switch to demo mode
      setIsInteractive(false)
      setManualModeSwitch(false)
      setDisplayedText("")
      setCurrentCommandIndex(0)
      setCurrentCharIndex(0)
      setIsTyping(false)
      setShowCommands(true)
      setUserInput("")
      setCommandHistory([])
      setHistoryIndex(-1)
      setCharts({})
      setShowMatrix(false)
      setShowParticles(false)
    } else {
      // Switch to interactive mode
      setIsInteractive(true)
      setManualModeSwitch(true)
      setDisplayedText("Welcome to Interactive Terminal Mode!\n\nType 'help' to see available commands. Try 'neofetch', 'weather' or 'chart btc'.\n")
      setCurrentCommandIndex(0)
      setCurrentCharIndex(0)
      setIsTyping(false)
      setShowCommands(false)
      setCharts({})
    }
    setVisibleLines(30)
  }, [isInteractive, cancelTyping])
  handleModeSwitchRef.current = handleModeSwitch

  // Prepare welcome commands with geolocation if available
  //const welcomeCommands = geo && geo.ip ? [
  //   `IP: ${geo.ip}`,
  //   `Location: ${[geo.city, geo.region, geo.country].filter(Boolean).join(", ")}`,
  //   geo.privacy && geo.privacy.vpn ? "VPN/Proxy detected: Yes" : undefined
  // ].filter(Boolean) as string[] : [
  //   "IP: 127.0.0.1",
  //   "Location: Matrix City"
  //]

  // Merge with the rest of the commands
  commands = [
    ...DEFAULT_COMMANDS
  ]

  // Helper to split output into lines
  const outputLines = displayedText.split("\n")
  const totalLines = outputLines.length
  const firstVisibleLine = Math.max(0, totalLines - visibleLines)
  const linesToShow = outputLines.slice(firstVisibleLine)

  // Infinite scroll: load more lines when scrolled to top
  useEffect(() => {
    const container = containerRef.current
    if (!container || (typeof window !== 'undefined' && window.innerWidth < 768)) return // Disable on mobile
    const handleScroll = () => {
      if (container.scrollTop === 0 && visibleLines < totalLines) {
        prevScrollHeight.current = container.scrollHeight
        setVisibleLines((v) => Math.min(v + 30, totalLines))
      }
    }
    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [visibleLines, totalLines])

  // Track whether the user is reading back through history (don't yank them to the bottom)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const onScroll = () => {
      stickToBottomRef.current =
        container.scrollHeight - container.scrollTop - container.clientHeight < 48
    }
    container.addEventListener('scroll', onScroll, { passive: true })
    return () => container.removeEventListener('scroll', onScroll)
  }, [])

  // Keep scroll position stable when loading more; follow new output when pinned to bottom
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    if (prevScrollHeight.current !== null) {
      const diff = container.scrollHeight - prevScrollHeight.current
      container.scrollTop = diff
      prevScrollHeight.current = null
    } else if (stickToBottomRef.current) {
      container.scrollTop = container.scrollHeight
    }
  }, [visibleLines, displayedText, charts])

  // New command / mode switch always re-pins to the bottom
  useEffect(() => {
    stickToBottomRef.current = true
  }, [commandHistory.length, isInteractive])

  // Content can grow after render (charts measuring themselves, fonts loading):
  // keep following the bottom whenever the output's size changes
  useEffect(() => {
    const content = contentRef.current
    const container = containerRef.current
    if (!content || !container) return
    const ro = new ResizeObserver(() => {
      if (stickToBottomRef.current && prevScrollHeight.current === null) {
        container.scrollTop = container.scrollHeight
      }
    })
    ro.observe(content)
    return () => ro.disconnect()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className={`terminal-container relative w-full max-w-full sm:max-w-4xl lg:max-w-5xl mx-auto rounded-xl overflow-hidden ${className}`}
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        boxShadow: '0 0 0 1px rgba(239,68,68,0.1), 0 0 80px rgba(239,68,68,0.06), 0 32px 64px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      {/* Circuit pattern background */}
      <canvas
        ref={circuitCanvasRef}
        className="absolute inset-0 w-full h-full rounded-md pointer-events-none z-0"
      />

      {/* Subtle CRT scanline texture */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.04) 2px, rgba(0,0,0,0.04) 4px)',
        }}
      />

      {/* Moving light-sweep scanline (CSS-animated, no React re-renders) */}
      <div className="absolute inset-0 pointer-events-none z-20 terminal-sweep" aria-hidden="true">
      <div
        className="absolute left-0 right-0 top-0"
        style={{
          height: '1px',
          background: 'linear-gradient(to right, transparent 0%, rgba(239,68,68,0.35) 20%, rgba(239,68,68,0.55) 50%, rgba(239,68,68,0.35) 80%, transparent 100%)',
          boxShadow: '0 0 8px rgba(239,68,68,0.35), 0 0 2px rgba(239,68,68,0.7)',
          filter: 'blur(0.5px)',
        }}
      />
      </div>

      {/* Terminal frame with enhanced styling and depth */}
      <motion.div
        className={`relative z-30 rounded-md overflow-hidden`}
      >
        {/* Enhanced terminal header with depth */}
        <div className="terminal-header flex flex-nowrap items-center gap-2 md:gap-4 px-2.5 py-2 sm:px-3 md:px-4 md:py-2.5 lg:px-5 lg:py-3 border-b relative overflow-hidden min-h-[40px]" style={{ background: 'rgba(0,0,0,0.72)', borderColor: 'rgba(255,255,255,0.08)' }}>
          {/* Header background pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] via-transparent to-white/[0.02]"></div>
          <div className="flex shrink-0 gap-1.5 sm:gap-2 relative z-10" aria-hidden="true">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500"></div>
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500"></div>
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-green-500"></div>
          </div>
          <div className="ml-1 sm:ml-2 md:ml-3 min-w-0 flex-1 text-[10px] sm:text-xs md:text-sm font-mono font-semibold tracking-wider relative z-10 truncate">
            levi@portfolio:~ <span style={{ color: '#ef4444' }}>levik.dev</span>
          </div>
          <div className="ml-auto flex shrink-0 flex-nowrap items-center gap-1.5 sm:gap-2 md:gap-3 text-[10px] sm:text-xs font-mono relative z-10">
            <motion.div
              className="flex items-center gap-1 sm:gap-2 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-md bg-white/10 border border-white/20 backdrop-blur-md"
              title={networkStatus === 'online' ? 'Online' : 'Offline'}
              style={{
                boxShadow: '0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
              }}
            >
              <div className="flex items-center gap-1 sm:gap-2">
                <motion.svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={networkStatus === 'online' ? '#22c55e' : '#ef4444'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  animate={networkStatus === 'online' ? {
                    scale: [1, 1.1, 1],
                  } : {
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: networkStatus === 'online' ? 2 : 1,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  <circle cx="12" cy="12" r="3" />
                </motion.svg>
                <span className="hidden min-[400px]:inline" style={{
                  color: networkStatus === 'online' ? '#22c55e' : '#ef4444',
                  fontWeight: '700',
                  fontSize: '11px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  textShadow: `0 0 4px ${networkStatus === 'online' ? 'rgba(34, 197, 94, 0.5)' : 'rgba(239, 68, 68, 0.5)'}`
                }}
                >
                  {networkStatus}
                </span>
              </div>
            </motion.div>

            {/* Compact Enhanced Date & Time display */}
            {isClient && (
              <motion.div
                className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md bg-white/10 border border-white/20 backdrop-blur-md relative overflow-hidden"
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
                  backdropFilter: 'blur(16px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                }}
              >
                <div className="flex items-center gap-1 sm:gap-2">
                  {/* Main clock icon */}
                  <div className="relative">
                    <motion.svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="relative z-10 w-2.5 h-2.5 sm:w-3 sm:h-3"
                      style={{ color: '#ef4444' }}
                      animate={{
                        rotate: [0, 360],
                        scale: [1, 1.05, 1]
                      }}
                      transition={{
                        rotate: { duration: 60, repeat: Infinity, ease: "linear" },
                        scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                      }}
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12,6 12,12 16,14" />
                    </motion.svg>

                    {/* Subtle clock glow */}
                    <div
                      className="absolute inset-0 w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-20"
                      style={{
                        background: 'radial-gradient(circle, rgba(245, 158, 11, 0.4), transparent)',
                        filter: 'blur(1px)'
                      }}
                    />
                  </div>

                  {/* Date and Time display */}
                  <div className="flex items-center gap-0.5 sm:gap-1">
                    <span
                      style={{
                        color: '#ffffff',
                        fontWeight: '700',
                        fontSize: '9px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px'
                      }}
                      className="sm:text-[11px] sm:tracking-[0.8px]"
                    >
                      {currentTime}
                    </span>
                    <span className="hidden sm:inline" style={{ color: '#94a3b8', fontSize: '6px' }}>•</span>
                    <span
                      className="hidden sm:inline"
                      style={{
                        color: '#e2e8f0',
                        fontWeight: '600',
                        fontSize: '9px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        textShadow: '0 0 4px rgba(226, 232, 240, 0.6)'
                      }}
                    >
                      {currentDate}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {showMatrix && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 border border-white/20 backdrop-blur-md"
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
                  backdropFilter: 'blur(16px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                }}
              >
                <div className="w-2 h-2 animate-pulse rounded-full" style={{
                  backgroundColor: '#dc2626',
                  boxShadow: '0 0 6px rgba(220,38,38,0.8)'
                }}></div>
                <span style={{
                  color: '#ef4444',
                  fontWeight: '700',
                  fontSize: '11px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  textShadow: '0 0 8px rgba(239,68,68,0.8)',
                  filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                }}>
                  MATRIX
                </span>
              </motion.div>
            )}
            {showParticles && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/10 border border-white/20 backdrop-blur-md"
                style={{
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.1)',
                  backdropFilter: 'blur(16px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                }}
              >
                <div className="w-2 h-2 animate-pulse rounded-full" style={{
                  backgroundColor: '#dc2626',
                  boxShadow: '0 0 6px rgba(220,38,38,0.8)'
                }}></div>
                <span style={{
                  color: '#ef4444',
                  fontWeight: '700',
                  fontSize: '11px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px',
                  textShadow: '0 0 8px rgba(239,68,68,0.8)',
                  filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                }}>
                  PARTICLES
                </span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Terminal body: fixed-height frame (canvases stay put) + inner scroll area */}
        <div
          className="terminal-body relative border-t font-mono text-xs sm:text-sm md:text-[15px]"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            color: '#f8fafc',
            borderColor: 'rgba(255, 255, 255, 0.06)',
            backgroundImage: 'radial-gradient(ellipse at 15% 0%, rgba(239,68,68,0.07) 0%, transparent 50%), radial-gradient(ellipse at 85% 100%, rgba(239,68,68,0.04) 0%, transparent 50%)',
            boxShadow: 'inset 0 8px 32px rgba(0,0,0,0.5), inset 0 -8px 24px rgba(0,0,0,0.2)'
          }}
          onClick={() => {
            // Don't steal focus (or pop the mobile keyboard) when the user is selecting text
            if (isInteractive && inputRef.current && !window.getSelection()?.toString()) {
              inputRef.current.focus({ preventScroll: true })
            }
          }}
        >
          <canvas
            ref={particleCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            style={{ opacity: showParticles ? 0.4 : 0 }}
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            style={{ opacity: showMatrix ? 0.5 : 0 }}
          />

          <div
            ref={containerRef}
            className="terminal-scroll hide-scrollbar relative z-10 h-full overflow-y-auto p-3 sm:p-4 md:p-5 lg:p-6"
          >
            <div ref={contentRef}>
            {linesToShow.map((line, idx) => {
              const absIndex = firstVisibleLine + idx
              const chart = line.match(CHART_MARKER)
              if (chart) {
                const snap = charts[chart[1]]
                return snap ? (
                  <motion.div
                    key={absIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="my-2.5"
                  >
                    <CryptoChart data={snap} />
                  </motion.div>
                ) : null
              }
              const isLast = idx === linesToShow.length - 1
              const caret = isLast && !isInteractive
                ? <span className={`terminal-caret${isTyping ? ' is-typing' : ''}`} aria-hidden="true" />
                : undefined
              return <div key={absIndex}>{formatText(line, caret)}</div>
            })}

            {/* Interactive prompt: the real <input> sits invisibly over this line only */}
            {isInteractive && (
              <div className="relative flex items-start leading-relaxed">
                <span className="select-none" style={{ color: '#ef4444', fontWeight: 700, marginRight: '0.5rem' }}>$</span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]" style={{ color: '#f8fafc' }}>
                  {userInput}
                  <span className="terminal-caret" aria-hidden="true" />
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyPress}
                  className="absolute inset-0 h-full w-full cursor-text opacity-0 outline-none border-none bg-transparent caret-transparent"
                  // 16px stops iOS Safari from zooming the page when the input is focused
                  style={{ fontSize: '16px' }}
                  aria-label="Terminal command input"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="send"
                />
              </div>
            )}
            </div>
          </div>
        </div>

        {/* Enhanced terminal footer with depth */}
        <div className="px-3 py-1.5 sm:px-4 sm:py-2 md:px-5 md:py-2 border-t text-xs font-mono relative overflow-hidden" style={{ background: 'rgba(0,0,0,0.72)', borderColor: 'rgba(255,255,255,0.08)' }}>
          {/* Footer background pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] via-transparent to-white/[0.02]"></div>

          <div className="flex flex-nowrap justify-between items-center gap-2 sm:gap-4 relative z-10" style={{ color: '#64748b' }}>
            {/* Enhanced mode toggle button with Glass UI */}
            <button
              type="button"
              aria-label={isInteractive ? 'Switch to demo mode' : 'Switch to interactive mode'}
              className="flex min-w-0 max-w-full items-center gap-3 px-3 py-1.5 rounded-md bg-white/10 border border-white/20 hover:bg-white/15 transition-colors duration-300 cursor-pointer group shadow-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
              style={{
                boxShadow: `
                  0 4px 12px rgba(0, 0, 0, 0.3),
                  0 2px 4px rgba(0, 0, 0, 0.2),
                  inset 0 1px 0 rgba(255, 255, 255, 0.2),
                  inset 0 -1px 0 rgba(0, 0, 0, 0.1)
                `,
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)'
              }}
              onClick={handleModeSwitch}
            >
              {isInteractive ? (
                <InteractiveIcon isActive={true} />
              ) : (
                <DemoIcon isActive={true} />
              )}
              <div className="flex min-w-0 flex-col">
                <span
                  className="font-bold text-xs uppercase tracking-wider"
                  style={{
                    color: isInteractive ? '#22c55e' : '#ef4444',
                    textShadow: `0 0 8px ${isInteractive ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'}`,
                    filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))'
                  }}
                >
                  {isInteractive ? 'INTERACTIVE' : 'DEMO'}
                </span>
                <span
                  className="truncate text-[10px] opacity-80 group-hover:opacity-100 transition-opacity"
                  style={{
                    color: '#e2e8f0',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                  }}
                >
                  {isInteractive ? 'Click to switch to demo mode' : 'Click to try interactive mode'}
                </span>
              </div>
              <motion.div
                className="ml-1"
                animate={{
                  x: [0, 2, 0],
                  opacity: [0.8, 1, 0.8]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    color: '#e2e8f0',
                    filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))'
                  }}
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </motion.div>
            </button>

            <div className="hidden min-[440px]:flex items-center gap-1.5" aria-hidden="true">
              {([
                { label: 'CPU',  value: `${cpuUsage.toFixed(0)}%`,    hi: cpuUsage > 70 },
                { label: 'MEM',  value: `${memoryUsage.toFixed(0)}%`, hi: memoryUsage > 70 },
                { label: 'LOAD', value: `${systemLoad.toFixed(0)}%`,  hi: systemLoad > 70 },
              ] as Array<{ label: string; value: string; hi: boolean }>).map((stat) => (
                <div
                  key={stat.label}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08]"
                  style={{ fontSize: '9px' }}
                >
                  <span style={{ color: '#475569', letterSpacing: '0.5px', fontWeight: 600 }}>{stat.label}</span>
                  <span style={{ color: stat.hi ? '#ef4444' : '#22c55e', fontWeight: 700, textShadow: stat.hi ? '0 0 6px rgba(239,68,68,0.7)' : '0 0 6px rgba(34,197,94,0.7)' }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Enhanced CSS for animations */}
      <style jsx>{`
        @keyframes scanlines {
          0% { transform: translateY(0); }
          100% { transform: translateY(3px); }
        }
        
        @keyframes glow {
          from { box-shadow: 0 0 8px #ef4444, 0 0 15px #ef4444, 0 0 20px #ef4444; }
          to { box-shadow: 0 0 15px #ef4444, 0 0 25px #ef4444, 0 0 35px #ef4444; }
        }
        
        .terminal-line {
          text-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
          transition: text-shadow 0.3s ease;
        }
        
        .terminal-container:hover .terminal-line {
          text-shadow: 0 0 12px rgba(239, 68, 68, 0.6);
        }

        /* Hide scrollbar for Chrome, Safari and Opera */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }

        /* Hide scrollbar for IE, Edge and Firefox */
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </motion.div>
  )
}
