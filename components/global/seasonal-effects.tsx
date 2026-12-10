"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { useVisualEffectsStore } from "@/store/visual-effects-store"
import {
    AUDIO_SEASONS,
    DEFAULT_SEASONAL_SETTINGS,
    particleCount,
    resolveSeason,
    type Season,
    type SeasonalSettingsConfig,
} from "@/lib/seasonal"

interface SeasonalEffectsProps {
    config?: SeasonalSettingsConfig
}

const INTERACTION_EVENTS = ["pointerdown", "touchstart", "keydown"] as const

function usePrefersReducedMotion() {
    const [reduced, setReduced] = useState(false)
    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
        const update = () => setReduced(mq.matches)
        update()
        mq.addEventListener("change", update)
        return () => mq.removeEventListener("change", update)
    }, [])
    return reduced
}

export function SeasonalEffects({ config = DEFAULT_SEASONAL_SETTINGS }: SeasonalEffectsProps) {
    const { weatherEffects, soundEffects, soundtrackVolume, generalVolume } = useVisualEffectsStore()
    const pathname = usePathname()
    const reducedMotion = usePrefersReducedMotion()

    // Resolved on the client (after mount) so server and client markup always match
    const [season, setSeason] = useState<Season | null>(null)
    useEffect(() => setSeason(resolveSeason(config)), [config])

    // ---------------- Audio (winter only: the assets are Christmas tracks) ----------------
    const audioSeason = !!season && AUDIO_SEASONS.includes(season)
    const musicAllowed = audioSeason && soundEffects && config.musicEnabled
    const shopAllowed = audioSeason && soundEffects && config.shopSoundEnabled
    const musicVolume = Math.min(soundtrackVolume, config.audioVolume)
    const shopVolume = Math.min(generalVolume, config.shopSoundVolume)

    // Latest values for event handlers/timers (avoids stale closures)
    const latest = useRef({ musicAllowed, shopAllowed, musicVolume, shopVolume, config, pathname })
    latest.current = { musicAllowed, shopAllowed, musicVolume, shopVolume, config, pathname }

    const melodyRef = useRef<HTMLAudioElement | null>(null)
    const impactRef = useRef<HTMLAudioElement | null>(null)
    const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const stopRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const interactedRef = useRef(false)
    const melodyPlayedRef = useRef(false) // play once per visit, don't restart on every return to "/"

    const getAudio = (ref: React.MutableRefObject<HTMLAudioElement | null>, src: string, loop = false) => {
        if (!ref.current) {
            const a = new Audio()
            a.preload = "none" // nothing downloads until it actually plays
            a.src = src
            a.loop = loop
            ref.current = a
        }
        return ref.current
    }

    const clearTimers = () => {
        if (fadeRef.current) clearInterval(fadeRef.current)
        if (stopRef.current) clearTimeout(stopRef.current)
        fadeRef.current = null
        stopRef.current = null
    }

    const stopMelody = () => {
        clearTimers()
        const m = melodyRef.current
        if (m) {
            m.pause()
            m.currentTime = 0
        }
    }

    const playMelody = () => {
        const l = latest.current
        if (!l.musicAllowed || melodyPlayedRef.current) return
        const m = getAudio(melodyRef, "/sounds/christmas-melody.mp3", true)
        if (!m.paused) return
        melodyPlayedRef.current = true
        m.volume = l.musicVolume / 100
        m.play().catch(() => {
            melodyPlayedRef.current = false // blocked by autoplay policy; retry on next gesture
        })

        clearTimers()
        stopRef.current = setTimeout(() => {
            if (!latest.current.config.musicFadeOut) return stopMelody()
            // Fade from the current volume to silence over ~2.5s
            const step = Math.max(0.005, m.volume / 25)
            fadeRef.current = setInterval(() => {
                if (m.volume > step) m.volume = Math.max(0, m.volume - step)
                else stopMelody()
            }, 100)
        }, l.config.musicDuration * 1000)
    }

    const playImpact = () => {
        const l = latest.current
        if (!l.shopAllowed) return
        const a = getAudio(impactRef, "/sounds/christmas-impact.mp3")
        a.currentTime = 0
        a.volume = l.shopVolume / 100
        a.play().catch(() => {})
    }

    const playForRoute = (path: string) => {
        if (path === "/") playMelody()
        else if (path.startsWith("/shop")) {
            stopMelody()
            playImpact()
        }
    }

    // Browsers only allow audio after a user gesture: start on the first one
    useEffect(() => {
        const onFirstInteraction = () => {
            if (interactedRef.current) return
            interactedRef.current = true
            INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, onFirstInteraction))
            playForRoute(latest.current.pathname)
        }
        INTERACTION_EVENTS.forEach((e) => window.addEventListener(e, onFirstInteraction, { passive: true }))
        return () => INTERACTION_EVENTS.forEach((e) => window.removeEventListener(e, onFirstInteraction))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Route changes after the first gesture
    useEffect(() => {
        if (interactedRef.current) playForRoute(pathname)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname])

    // Muted / disabled by the visitor or admin: stop immediately
    useEffect(() => {
        if (!musicAllowed) stopMelody()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [musicAllowed])

    // Live volume changes (not while fading out)
    useEffect(() => {
        if (melodyRef.current && !fadeRef.current) melodyRef.current.volume = musicVolume / 100
        if (impactRef.current) impactRef.current.volume = shopVolume / 100
    }, [musicVolume, shopVolume])

    // Cleanup on unmount
    useEffect(() => () => stopMelody(), [])

    // ---------------- Visual overlay ----------------
    if (!season || !config.enabled || !weatherEffects || reducedMotion) return null

    return (
        <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
            <SeasonalParticles season={season} density={densityFor(season, config)} />
        </div>
    )
}

export function densityFor(season: Season, config: SeasonalSettingsConfig) {
    return season === "winter" ? config.snowDensity : season === "autumn" ? config.leavesDensity : config.summerDensity
}

/** Renders the particle effect for a season. `contained` sizes to the parent (admin preview). */
export function SeasonalParticles({ season, density, contained = false }: { season: Season; density: number; contained?: boolean }) {
    if (season === "winter") return <SnowEffect density={density} contained={contained} />
    if (season === "autumn") return <LeavesEffect density={density} contained={contained} />
    return <SummerEffect density={density} contained={contained} />
}

// ---------------------------------------------------------------------------
// Shared canvas loop
// ---------------------------------------------------------------------------

type ParticleSystem<P> = {
    create: (w: number, h: number, initial: boolean) => P
    step: (p: P, w: number, h: number, ctx: CanvasRenderingContext2D) => void
    season: Season
    composite?: GlobalCompositeOperation
}

function useParticleCanvas<P>(density: number, contained: boolean, system: ParticleSystem<P>) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext("2d")
        if (!canvas || !ctx) return

        let raf = 0
        let w = 0
        let h = 0
        let particles: P[] = []

        const resize = () => {
            const el = contained ? canvas.parentElement : null
            w = el ? el.clientWidth : window.innerWidth
            h = el ? el.clientHeight : window.innerHeight
            canvas.width = w
            canvas.height = h
            const count = particleCount(system.season, w, density)
            particles = Array.from({ length: count }, () => system.create(w, h, true))
        }

        const draw = () => {
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.globalAlpha = 1
            ctx.globalCompositeOperation = "source-over"
            ctx.clearRect(0, 0, w, h)
            if (system.composite) ctx.globalCompositeOperation = system.composite
            for (const p of particles) system.step(p, w, h, ctx)
            raf = requestAnimationFrame(draw)
        }

        resize()
        draw()

        let ro: ResizeObserver | null = null
        if (contained && canvas.parentElement) {
            ro = new ResizeObserver(resize)
            ro.observe(canvas.parentElement)
        } else {
            window.addEventListener("resize", resize)
        }

        return () => {
            cancelAnimationFrame(raf)
            ro?.disconnect()
            window.removeEventListener("resize", resize)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [density, contained])

    return canvasRef
}

/** Pre-renders a sprite once so each frame is a cheap drawImage (no per-particle shadowBlur). */
function makeSprite(size: number, paint: (ctx: CanvasRenderingContext2D, size: number) => void) {
    const c = document.createElement("canvas")
    c.width = c.height = size
    const ctx = c.getContext("2d")
    if (ctx) paint(ctx, size)
    return c
}

function drawRotated(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, scale: number, rot: number, scaleX = 1) {
    const cos = Math.cos(rot) * scale
    const sin = Math.sin(rot) * scale
    ctx.setTransform(cos * scaleX, sin * scaleX, -sin, cos, x, y)
    ctx.drawImage(img, -img.width / 2, -img.height / 2)
}

// ---------------------------------------------------------------------------
// Winter: snow
// ---------------------------------------------------------------------------

const SNOW_SPRITE_R = 14
let snowSprite: HTMLCanvasElement | null = null
const getSnowSprite = () =>
    (snowSprite ??= makeSprite(SNOW_SPRITE_R * 2 + 12, (ctx, size) => {
        const r = SNOW_SPRITE_R
        ctx.translate(size / 2, size / 2)
        ctx.strokeStyle = "rgba(255,255,255,1)"
        ctx.lineWidth = Math.max(1, r * 0.13)
        ctx.lineCap = "round"
        ctx.shadowBlur = r * 0.6
        ctx.shadowColor = "rgba(255,255,255,0.6)"
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
            ctx.moveTo(0, 0)
            ctx.lineTo(0, r)
            ctx.moveTo(0, r * 0.45)
            ctx.lineTo(r * 0.28, r * 0.68)
            ctx.moveTo(0, r * 0.45)
            ctx.lineTo(-r * 0.28, r * 0.68)
            ctx.rotate(Math.PI / 3)
        }
        ctx.stroke()
    }))

type Flake = { x: number; y: number; r: number; speed: number; wind: number; sway: number; swaySpeed: number; rot: number; rotSpeed: number; alpha: number }

const snowSystem: ParticleSystem<Flake> = {
    season: "winter",
    create: (w, h, initial) => {
        const depth = Math.random() // 0 = far, 1 = near
        return {
            x: Math.random() * w,
            y: initial ? Math.random() * h : -10,
            r: (Math.random() * 3 + 2) * (depth * 0.8 + 0.4),
            speed: (Math.random() + 0.8) * (depth * 0.8 + 0.4),
            wind: (Math.random() - 0.5) * 0.3,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: Math.random() * 0.02 + 0.01,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.02,
            alpha: (Math.random() * 0.6 + 0.4) * (depth * 0.7 + 0.3),
        }
    },
    step: (p, w, h, ctx) => {
        p.y += p.speed
        p.x += p.wind + Math.sin(p.sway) * 0.5
        p.sway += p.swaySpeed
        p.rot += p.rotSpeed
        if (p.y > h + p.r) {
            p.y = -p.r
            p.x = Math.random() * w
        }
        if (p.x > w + p.r) p.x = -p.r
        else if (p.x < -p.r) p.x = w + p.r
        ctx.globalAlpha = p.alpha
        drawRotated(ctx, getSnowSprite(), p.x, p.y, p.r / SNOW_SPRITE_R, p.rot)
    },
}

function SnowEffect({ density, contained }: { density: number; contained: boolean }) {
    const ref = useParticleCanvas(density, contained, snowSystem)
    return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" />
}

// ---------------------------------------------------------------------------
// Autumn: leaves (shaped sprites that tumble in 3D via horizontal flip)
// ---------------------------------------------------------------------------

const LEAF_COLORS = ["#d97706", "#b45309", "#92400e", "#c2410c", "#f59e0b", "#a16207"]
const LEAF_SPRITE = 32
let leafSprites: HTMLCanvasElement[] | null = null
const getLeafSprites = () =>
    (leafSprites ??= LEAF_COLORS.map((color) =>
        makeSprite(LEAF_SPRITE, (ctx, s) => {
            ctx.translate(s / 2, s / 2)
            const L = s * 0.42
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.moveTo(0, -L)
            ctx.bezierCurveTo(L * 0.75, -L * 0.55, L * 0.7, L * 0.45, 0, L)
            ctx.bezierCurveTo(-L * 0.7, L * 0.45, -L * 0.75, -L * 0.55, 0, -L)
            ctx.fill()
            // Midrib + stem
            ctx.strokeStyle = "rgba(0,0,0,0.25)"
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(0, -L * 0.85)
            ctx.lineTo(0, L * 1.15)
            ctx.stroke()
        }),
    ))

type Leaf = { x: number; y: number; size: number; speed: number; rot: number; rotSpeed: number; flip: number; flipSpeed: number; osc: number; oscSpeed: number; sprite: number; alpha: number }

const leavesSystem: ParticleSystem<Leaf> = {
    season: "autumn",
    create: (w, h, initial) => ({
        x: Math.random() * w,
        y: initial ? Math.random() * h : -20,
        size: Math.random() * 10 + 8,
        speed: Math.random() * 1.2 + 0.6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: Math.random() * 0.05 + 0.02,
        osc: Math.random() * Math.PI * 2,
        oscSpeed: Math.random() * 0.03 + 0.01,
        sprite: Math.floor(Math.random() * LEAF_COLORS.length),
        alpha: Math.random() * 0.35 + 0.5,
    }),
    step: (p, w, h, ctx) => {
        p.y += p.speed
        p.x += Math.sin(p.osc) * 1.1
        p.osc += p.oscSpeed
        p.rot += p.rotSpeed
        p.flip += p.flipSpeed
        if (p.y > h + p.size) {
            p.y = -p.size
            p.x = Math.random() * w
        }
        ctx.globalAlpha = p.alpha
        // cos(flip) squashes the leaf horizontally so it appears to tumble
        drawRotated(ctx, getLeafSprites()[p.sprite], p.x, p.y, p.size / (LEAF_SPRITE * 0.42), p.rot, Math.cos(p.flip))
    },
}

function LeavesEffect({ density, contained }: { density: number; contained: boolean }) {
    const ref = useParticleCanvas(density, contained, leavesSystem)
    return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none opacity-70" />
}

// ---------------------------------------------------------------------------
// Summer: warm sun motes drifting upward (the palm tree lives in the navbar)
// ---------------------------------------------------------------------------

const MOTE_SPRITE = 32
let moteSprite: HTMLCanvasElement | null = null
const getMoteSprite = () =>
    (moteSprite ??= makeSprite(MOTE_SPRITE, (ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
        g.addColorStop(0, "rgba(255,236,170,1)")
        g.addColorStop(0.25, "rgba(253,186,116,0.55)")
        g.addColorStop(1, "rgba(251,146,60,0)")
        ctx.fillStyle = g
        ctx.fillRect(0, 0, s, s)
    }))

type Mote = { x: number; y: number; size: number; vy: number; drift: number; phase: number; twinkle: number; alpha: number }

const summerSystem: ParticleSystem<Mote> = {
    season: "summer",
    composite: "lighter",
    create: (w, h, initial) => ({
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 10,
        size: Math.random() * 10 + 4,
        vy: -(Math.random() * 0.35 + 0.1),
        drift: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        twinkle: Math.random() * 0.03 + 0.01,
        alpha: Math.random() * 0.35 + 0.15,
    }),
    step: (p, w, h, ctx) => {
        p.y += p.vy
        p.x += p.drift + Math.sin(p.phase) * 0.15
        p.phase += p.twinkle
        if (p.y < -p.size) {
            p.y = h + p.size
            p.x = Math.random() * w
        }
        ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase * 2))
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.drawImage(getMoteSprite(), p.x - p.size, p.y - p.size, p.size * 2, p.size * 2)
    },
}

function SummerEffect({ density, contained }: { density: number; contained: boolean }) {
    const ref = useParticleCanvas(density, contained, summerSystem)
    return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" />
}
