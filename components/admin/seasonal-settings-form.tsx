"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { NeonSlider } from "@/components/ui/neon-slider"
import {
    Activity, Ban, CalendarDays, Clock, Eye, Info, Leaf, Loader2, Music, Play, RotateCcw,
    Save, ShoppingBag, Snowflake, Sparkles, Square, Sun, Undo2, Volume2, type LucideIcon,
} from "lucide-react"
import { showTerminalToast } from "@/components/global/terminal-toast"
import { updateSeasonalSettings } from "@/actions/seasonal-settings"
import {
    AUDIO_SEASONS,
    DEFAULT_SEASONAL_SETTINGS,
    SEASON_CALENDAR,
    SEASON_META,
    nextAutoChange,
    resolveSeason,
    seasonForDate,
    type Season,
    type SeasonalMode,
    type SeasonalSettingsConfig,
} from "@/lib/seasonal"
import { SeasonalParticles, densityFor } from "@/components/global/seasonal-effects"
import { cn } from "@/lib/utils"

const SEASON_ICON: Record<Season, LucideIcon> = { winter: Snowflake, autumn: Leaf, summer: Sun }
const PARTICLE_LABEL: Record<Season, string> = { winter: "Snowfall", autumn: "Falling leaves", summer: "Sun motes" }
const SEASON_COLOR: Record<Season, string> = { winter: "text-cyan-400", autumn: "text-orange-400", summer: "text-yellow-400" }

const MODE_OPTIONS: { value: SeasonalMode; label: string; icon: LucideIcon; color: string; ring: string }[] = [
    { value: "auto", label: "Auto", icon: Sparkles, color: "text-amber-400", ring: "border-amber-500/50 bg-amber-500/10" },
    { value: "winter", label: "Winter", icon: Snowflake, color: "text-cyan-400", ring: "border-cyan-500/50 bg-cyan-500/10" },
    { value: "autumn", label: "Autumn", icon: Leaf, color: "text-orange-400", ring: "border-orange-500/50 bg-orange-500/10" },
    { value: "summer", label: "Summer", icon: Sun, color: "text-yellow-400", ring: "border-yellow-500/50 bg-yellow-500/10" },
    { value: "none", label: "Off", icon: Ban, color: "text-zinc-400", ring: "border-zinc-500/50 bg-zinc-500/10" },
]

const formatDuration = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`)

const cardClass = "rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl relative overflow-hidden"
const panelClass = "rounded-xl border border-white/10 bg-white/[0.03] p-4"

export function SeasonalSettingsForm({ settings: initial }: { settings: SeasonalSettingsConfig }) {
    const [saved, setSaved] = useState(initial)
    const [draft, setDraft] = useState(initial)
    const [isPending, startTransition] = useTransition()

    const isDirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft])
    const isDefault = useMemo(() => JSON.stringify(draft) === JSON.stringify(DEFAULT_SEASONAL_SETTINGS), [draft])

    const set = <K extends keyof SeasonalSettingsConfig>(key: K, value: SeasonalSettingsConfig[K]) =>
        setDraft((prev) => ({ ...prev, [key]: value }))

    // Warn before leaving with unsaved changes
    useEffect(() => {
        if (!isDirty) return
        const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
        window.addEventListener("beforeunload", onBeforeUnload)
        return () => window.removeEventListener("beforeunload", onBeforeUnload)
    }, [isDirty])

    const handleSave = () =>
        startTransition(async () => {
            const result = await updateSeasonalSettings(draft)
            if (result.success) {
                setSaved(result.settings)
                setDraft(result.settings)
                showTerminalToast.success("SEASONAL CONFIG SAVED", "Changes are live for new page loads.")
            } else {
                showTerminalToast.error("SAVE FAILED", result.error)
            }
        })

    const draftSeason = resolveSeason(draft)

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <LiveStatus settings={saved} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* ---------------- Visuals ---------------- */}
                <section className={cardClass}>
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_55%)]" />
                    <CardTitle icon={Snowflake} color="blue" title="Seasonal Effects" subtitle="Visual ambience" />
                    <div className="relative space-y-6 p-6 pt-0">
                        <div className="space-y-3">
                            <Label className="text-zinc-200">Theme</Label>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Seasonal theme">
                                {MODE_OPTIONS.map((opt) => {
                                    const active = draft.mode === opt.value
                                    const autoNow = opt.value === "auto" ? seasonForDate(new Date()) : null
                                    return (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={active}
                                            onClick={() => set("mode", opt.value)}
                                            className={cn(
                                                "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60",
                                                active ? opt.ring : "border-white/10 bg-white/[0.02] text-zinc-400 hover:bg-white/[0.06]",
                                            )}
                                        >
                                            <opt.icon className={cn("h-5 w-5", active ? opt.color : "text-zinc-500")} />
                                            <span className={active ? "text-white" : ""}>{opt.label}</span>
                                            {opt.value === "auto" && (
                                                <span className="text-[9px] font-normal text-zinc-500">
                                                    now: {autoNow ? SEASON_META[autoNow].label : "none"}
                                                </span>
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <ToggleRow
                            label="Enable overlay"
                            hint="Master switch for the particle effects. Visitors can also turn them off in their Settings."
                            checked={draft.enabled}
                            onChange={(v) => set("enabled", v)}
                            color="data-[state=checked]:bg-blue-600"
                        />

                        <div className={cn("space-y-5", !draft.enabled && "pointer-events-none opacity-40")}>
                            {(["winter", "autumn", "summer"] as Season[]).map((s) => {
                                const key = s === "winter" ? "snowDensity" : s === "autumn" ? "leavesDensity" : "summerDensity"
                                const Icon = SEASON_ICON[s]
                                const isActive = draftSeason === s
                                return (
                                    <SliderRow
                                        key={s}
                                        icon={Icon}
                                        iconClass={SEASON_COLOR[s]}
                                        label={`${PARTICLE_LABEL[s]} density`}
                                        badge={isActive ? "active" : undefined}
                                        value={draft[key]}
                                        display={`${draft[key]}%`}
                                        min={1}
                                        max={100}
                                        onChange={(v) => set(key, v)}
                                        colorClass={s === "winter" ? "text-cyan-500" : s === "autumn" ? "text-orange-500" : "text-yellow-500"}
                                        dim={!isActive}
                                    />
                                )
                            })}
                        </div>

                        <EffectPreview draft={draft} />
                    </div>
                </section>

                {/* ---------------- Audio ---------------- */}
                <section className={cardClass}>
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.12),transparent_55%)]" />
                    <CardTitle icon={Music} color="purple" title="Audio Immersion" subtitle="Background soundscape" />
                    <div className="relative space-y-6 p-6 pt-0">
                        <div className="flex gap-3 rounded-xl border border-purple-500/20 bg-purple-500/[0.06] p-3 text-xs text-zinc-400">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                            <p>
                                Audio plays during <span className="text-zinc-200">winter</span> only (Christmas melody and shop
                                impact). Browsers need a first click before sound can start, and visitors hear it only if they
                                have sound enabled in their Settings.
                            </p>
                        </div>

                        <div className={cn(panelClass, "space-y-5")}>
                            <ToggleRow
                                label="Background music"
                                hint="Plays the melody on the homepage, once per visit."
                                checked={draft.musicEnabled}
                                onChange={(v) => set("musicEnabled", v)}
                                color="data-[state=checked]:bg-purple-600"
                                bare
                            />
                            <div className={cn("space-y-5 border-t border-white/5 pt-5", !draft.musicEnabled && "pointer-events-none opacity-40")}>
                                <SliderRow
                                    icon={Clock}
                                    iconClass="text-purple-400"
                                    label="Play duration"
                                    value={draft.musicDuration}
                                    display={formatDuration(draft.musicDuration)}
                                    min={5}
                                    max={300}
                                    step={5}
                                    onChange={(v) => set("musicDuration", v)}
                                    colorClass="text-purple-500"
                                />
                                <ToggleRow
                                    label="Smart fade out"
                                    hint="Fade to silence at the end instead of cutting off."
                                    checked={draft.musicFadeOut}
                                    onChange={(v) => set("musicFadeOut", v)}
                                    color="data-[state=checked]:bg-pink-600"
                                    icon={Activity}
                                    bare
                                />
                                <SliderRow
                                    icon={Volume2}
                                    iconClass="text-emerald-400"
                                    label="Music volume cap"
                                    value={draft.audioVolume}
                                    display={`${draft.audioVolume}%`}
                                    min={0}
                                    max={100}
                                    onChange={(v) => set("audioVolume", v)}
                                    colorClass="text-emerald-500"
                                    action={<TestSound src="/sounds/christmas-melody.mp3" volume={draft.audioVolume} seconds={6} />}
                                />
                            </div>
                        </div>

                        <div className={cn(panelClass, "space-y-5")}>
                            <ToggleRow
                                label="Shop ambience"
                                hint="Plays an impact sound when entering the shop."
                                checked={draft.shopSoundEnabled}
                                onChange={(v) => set("shopSoundEnabled", v)}
                                color="data-[state=checked]:bg-amber-600"
                                bare
                            />
                            <div className={cn("border-t border-white/5 pt-5", !draft.shopSoundEnabled && "pointer-events-none opacity-40")}>
                                <SliderRow
                                    icon={ShoppingBag}
                                    iconClass="text-amber-400"
                                    label="Shop impact volume"
                                    value={draft.shopSoundVolume}
                                    display={`${draft.shopSoundVolume}%`}
                                    min={0}
                                    max={100}
                                    onChange={(v) => set("shopSoundVolume", v)}
                                    colorClass="text-amber-500"
                                    action={<TestSound src="/sounds/christmas-impact.mp3" volume={draft.shopSoundVolume} />}
                                />
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* ---------------- Sticky save bar ---------------- */}
            <div className="sticky bottom-4 z-40 rounded-2xl border border-white/10 bg-black/80 shadow-2xl backdrop-blur-xl">
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
                    <p className={cn("flex items-center gap-2 text-sm", isDirty ? "text-amber-400" : "text-zinc-500")}>
                        <span className={cn("h-2 w-2 rounded-full", isDirty ? "bg-amber-400 animate-pulse" : "bg-emerald-500")} />
                        {isDirty ? "Unsaved changes" : "All changes saved"}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isDefault || isPending}
                            onClick={() => setDraft(DEFAULT_SEASONAL_SETTINGS)}
                            className="text-zinc-400 hover:text-white"
                        >
                            <RotateCcw className="mr-1.5 h-4 w-4" /> Defaults
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!isDirty || isPending}
                            onClick={() => setDraft(saved)}
                            className="text-zinc-400 hover:text-white"
                        >
                            <Undo2 className="mr-1.5 h-4 w-4" /> Discard
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSave}
                            disabled={!isDirty || isPending}
                            className="h-10 rounded-xl border border-green-500/30 bg-green-500/10 px-5 font-orbitron text-xs font-bold tracking-wider text-green-400 hover:bg-green-500/20 disabled:opacity-40"
                        >
                            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            {isPending ? "SAVING..." : "SAVE CONFIGURATION"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------

function LiveStatus({ settings }: { settings: SeasonalSettingsConfig }) {
    // Client-only date math (avoids SSR/client timezone mismatch)
    const [now, setNow] = useState<Date | null>(null)
    useEffect(() => setNow(new Date()), [])
    if (!now) return <div className={cn(cardClass, "h-[92px]")} />

    const season = resolveSeason(settings, now)
    const next = nextAutoChange(now)
    const Icon = season ? SEASON_ICON[season] : Ban
    const visualsOn = !!season && settings.enabled
    const audioOn = !!season && AUDIO_SEASONS.includes(season) && (settings.musicEnabled || settings.shopSoundEnabled)

    return (
        <section className={cn(cardClass, "flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between")}>
            <div className="flex items-center gap-4">
                <div className={cn("flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5", season ? SEASON_COLOR[season] : "text-zinc-500")}>
                    <Icon className="h-6 w-6" />
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                            Live now
                        </span>
                        <span className="font-orbitron text-lg font-bold text-white">
                            {season ? `${SEASON_META[season].label} · ${SEASON_META[season].effect}` : "No seasonal theme"}
                        </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                        {settings.mode === "auto"
                            ? `Auto mode · changes to ${next.season ? SEASON_META[next.season].label : "no theme"} on ${next.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                            : settings.mode === "none"
                              ? "Effects are turned off"
                              : `Pinned to ${SEASON_META[settings.mode].label} (ignores the calendar)`}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
                <StatusChip on={visualsOn} label={visualsOn ? "Overlay on" : season ? "Overlay disabled" : "Overlay idle"} icon={Eye} />
                <StatusChip
                    on={audioOn}
                    label={audioOn ? "Audio on" : season && !AUDIO_SEASONS.includes(season) ? `No audio in ${SEASON_META[season].label.toLowerCase()}` : "Audio off"}
                    icon={Music}
                />
                <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-zinc-400" title="Auto mode calendar">
                    <CalendarDays className="h-3.5 w-3.5" />
                    {SEASON_CALENDAR.map((c) => `${SEASON_META[c.season].emoji} ${c.label}`).join("  ·  ")}
                </div>
            </div>
        </section>
    )
}

function StatusChip({ on, label, icon: Icon }: { on: boolean; label: string; icon: LucideIcon }) {
    return (
        <span
            className={cn(
                "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5",
                on ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-white/10 bg-white/[0.03] text-zinc-500",
            )}
        >
            <Icon className="h-3.5 w-3.5" /> {label}
        </span>
    )
}

function EffectPreview({ draft }: { draft: SeasonalSettingsConfig }) {
    const resolved = resolveSeason(draft)
    const [picked, setPicked] = useState<Season | null>(null)
    const season = picked ?? resolved ?? "winter"

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label className="text-zinc-300">Live preview</Label>
                <div className="flex gap-1">
                    {(["winter", "autumn", "summer"] as Season[]).map((s) => {
                        const Icon = SEASON_ICON[s]
                        return (
                            <button
                                key={s}
                                type="button"
                                onClick={() => setPicked(s)}
                                aria-pressed={season === s}
                                title={`Preview ${SEASON_META[s].label}`}
                                className={cn(
                                    "flex h-7 w-7 items-center justify-center rounded-md border transition-colors",
                                    season === s ? "border-white/20 bg-white/10" : "border-transparent hover:bg-white/5",
                                )}
                            >
                                <Icon className={cn("h-3.5 w-3.5", season === s ? SEASON_COLOR[s] : "text-zinc-500")} />
                            </button>
                        )
                    })}
                </div>
            </div>
            <div className="relative h-44 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-b from-zinc-950 to-black">
                {/* Faux page skeleton so density reads in context */}
                <div className="absolute inset-0 space-y-3 p-4 opacity-40" aria-hidden="true">
                    <div className="h-3 w-24 rounded bg-white/10" />
                    <div className="h-6 w-2/3 rounded bg-white/10" />
                    <div className="h-3 w-1/2 rounded bg-white/5" />
                    <div className="flex gap-2 pt-2">
                        <div className="h-7 w-20 rounded bg-red-500/20" />
                        <div className="h-7 w-20 rounded bg-white/10" />
                    </div>
                </div>
                {draft.enabled ? (
                    <SeasonalParticles key={season} season={season} density={densityFor(season, draft)} contained />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-wider text-zinc-500">
                        Overlay disabled
                    </div>
                )}
                {picked && picked !== resolved && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-zinc-400">
                        Previewing {SEASON_META[picked].label} (not active)
                    </span>
                )}
            </div>
        </div>
    )
}

function TestSound({ src, volume, seconds }: { src: string; volume: number; seconds?: number }) {
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [playing, setPlaying] = useState(false)

    const stop = () => {
        if (timerRef.current) clearTimeout(timerRef.current)
        audioRef.current?.pause()
        setPlaying(false)
    }

    useEffect(() => () => stop(), [])
    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = volume / 100
    }, [volume])

    const play = () => {
        if (playing) return stop()
        const a = (audioRef.current ??= new Audio(src))
        a.currentTime = 0
        a.volume = volume / 100
        a.onended = () => setPlaying(false)
        a.play()
            .then(() => setPlaying(true))
            .catch(() => showTerminalToast.error("PLAYBACK BLOCKED", "Your browser blocked audio playback."))
        if (seconds) timerRef.current = setTimeout(stop, seconds * 1000)
    }

    return (
        <button
            type="button"
            onClick={play}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-300 transition-colors hover:bg-white/10"
            aria-label={playing ? "Stop test sound" : "Play test sound"}
        >
            {playing ? <Square className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? "Stop" : "Test"}
        </button>
    )
}

function CardTitle({ icon: Icon, color, title, subtitle }: { icon: LucideIcon; color: "blue" | "purple"; title: string; subtitle: string }) {
    const tone =
        color === "blue"
            ? "bg-blue-500/10 border-blue-500/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
            : "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
    return (
        <div className="relative flex items-center gap-3 p-6">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl border", tone)}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <h2 className={cn("font-orbitron text-xl tracking-wide", color === "blue" ? "text-blue-100" : "text-purple-100")}>{title}</h2>
                <p className={cn("text-xs uppercase tracking-wider", color === "blue" ? "text-blue-400/50" : "text-purple-400/50")}>{subtitle}</p>
            </div>
        </div>
    )
}

function ToggleRow({
    label, hint, checked, onChange, color, icon: Icon, bare = false,
}: {
    label: string
    hint?: string
    checked: boolean
    onChange: (v: boolean) => void
    color: string
    icon?: LucideIcon
    bare?: boolean
}) {
    const id = `toggle-${label.replace(/\s+/g, "-").toLowerCase()}`
    return (
        <div className={cn("flex items-center justify-between gap-4", !bare && panelClass)}>
            <div className="space-y-1">
                <Label htmlFor={id} className="flex items-center gap-2 text-zinc-200">
                    {Icon && <Icon className="h-4 w-4 text-pink-400" />}
                    {label}
                </Label>
                {hint && <p className="text-xs text-zinc-500">{hint}</p>}
            </div>
            <Switch id={id} checked={checked} onCheckedChange={onChange} className={color} />
        </div>
    )
}

function SliderRow({
    icon: Icon, iconClass, label, badge, value, display, min, max, step = 1, onChange, colorClass, dim, action,
}: {
    icon: LucideIcon
    iconClass: string
    label: string
    badge?: string
    value: number
    display: string
    min: number
    max: number
    step?: number
    onChange: (v: number) => void
    colorClass: string
    dim?: boolean
    action?: React.ReactNode
}) {
    return (
        <div className={cn("space-y-3 transition-opacity", dim && "opacity-60 hover:opacity-100")}>
            <div className="flex items-center justify-between gap-2">
                <Label className="flex items-center gap-2 text-zinc-300">
                    <Icon className={cn("h-4 w-4", iconClass)} />
                    {label}
                    {badge && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-px text-[9px] uppercase tracking-wider text-emerald-400">
                            {badge}
                        </span>
                    )}
                </Label>
                <div className="flex items-center gap-2">
                    {action}
                    <span className="min-w-[3.5rem] rounded border border-white/10 bg-white/5 px-2 py-1 text-center font-mono text-xs text-zinc-200">
                        {display}
                    </span>
                </div>
            </div>
            {/* `??` not `||`: 0 is a valid volume (the old `|| 20` snapped 0% back to the default) */}
            <NeonSlider
                value={[value ?? min]}
                min={min}
                max={max}
                step={step}
                onValueChange={(v) => onChange(v[0])}
                className={colorClass}
                aria-label={label}
            />
        </div>
    )
}
