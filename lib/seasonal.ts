// Shared (client + server) seasonal-effects config, defaults and season resolution.

export type SeasonalMode = "auto" | "winter" | "autumn" | "summer" | "none"
export type Season = "winter" | "autumn" | "summer"

export interface SeasonalSettingsConfig {
    mode: SeasonalMode
    enabled: boolean // master switch for visual overlays
    snowDensity: number // 1-100
    leavesDensity: number // 1-100
    summerDensity: number // 1-100
    musicEnabled: boolean
    musicDuration: number // seconds, 5-300
    musicFadeOut: boolean
    audioVolume: number // 0-100 (cap for the background melody)
    shopSoundEnabled: boolean
    shopSoundVolume: number // 0-100 (cap for the shop impact sound)
}

export const DEFAULT_SEASONAL_SETTINGS: SeasonalSettingsConfig = {
    mode: "auto",
    enabled: true,
    snowDensity: 50,
    leavesDensity: 30,
    summerDensity: 40,
    musicEnabled: true,
    musicDuration: 15,
    musicFadeOut: true,
    audioVolume: 20,
    shopSoundEnabled: true,
    shopSoundVolume: 40,
}

const MODES: SeasonalMode[] = ["auto", "winter", "autumn", "summer", "none"]

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
    const n = typeof v === "number" ? v : Number(v)
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback
}
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback)

/** Coerces untrusted/partial input (DB JSON, form posts) into a valid config. */
export function sanitizeSeasonalSettings(input: Partial<SeasonalSettingsConfig> | null | undefined): SeasonalSettingsConfig {
    const d = DEFAULT_SEASONAL_SETTINGS
    const i = input ?? {}
    return {
        mode: MODES.includes(i.mode as SeasonalMode) ? (i.mode as SeasonalMode) : d.mode,
        enabled: bool(i.enabled, d.enabled),
        snowDensity: clamp(i.snowDensity, 1, 100, d.snowDensity),
        leavesDensity: clamp(i.leavesDensity, 1, 100, d.leavesDensity),
        summerDensity: clamp(i.summerDensity, 1, 100, d.summerDensity),
        musicEnabled: bool(i.musicEnabled, d.musicEnabled),
        musicDuration: clamp(i.musicDuration, 5, 300, d.musicDuration),
        musicFadeOut: bool(i.musicFadeOut, d.musicFadeOut),
        audioVolume: clamp(i.audioVolume, 0, 100, d.audioVolume),
        shopSoundEnabled: bool(i.shopSoundEnabled, d.shopSoundEnabled),
        shopSoundVolume: clamp(i.shopSoundVolume, 0, 100, d.shopSoundVolume),
    }
}

/** Calendar used by Auto mode. Spring (Mar–May) and September have no effect. */
export const SEASON_CALENDAR: { season: Season; months: number[]; label: string }[] = [
    { season: "winter", months: [11, 0, 1], label: "Dec – Feb" },
    { season: "summer", months: [5, 6, 7], label: "Jun – Aug" },
    { season: "autumn", months: [9, 10], label: "Oct – Nov" },
]

export function seasonForDate(date: Date): Season | null {
    const m = date.getMonth()
    return SEASON_CALENDAR.find((s) => s.months.includes(m))?.season ?? null
}

/** The season whose theme is active for this config (ignores the `enabled` overlay switch). */
export function resolveSeason(config: Pick<SeasonalSettingsConfig, "mode">, date = new Date()): Season | null {
    if (config.mode === "none") return null
    if (config.mode === "auto") return seasonForDate(date)
    return config.mode
}

/** Next date Auto mode switches theme, for the admin status bar. */
export function nextAutoChange(date = new Date()): { date: Date; season: Season | null } {
    const current = seasonForDate(date)
    for (let i = 1; i <= 12; i++) {
        const d = new Date(date.getFullYear(), date.getMonth() + i, 1)
        const s = seasonForDate(d)
        if (s !== current) return { date: d, season: s }
    }
    return { date, season: current }
}

/** Audio assets exist for winter only (Christmas melody + impact). */
export const AUDIO_SEASONS: Season[] = ["winter"]

export const SEASON_META: Record<Season, { label: string; effect: string; emoji: string }> = {
    winter: { label: "Winter", effect: "Snowfall", emoji: "❄" },
    autumn: { label: "Autumn", effect: "Falling leaves", emoji: "🍂" },
    summer: { label: "Summer", effect: "Sun motes + palm tree", emoji: "☀" },
}

/** Particle count for a viewport width at a given density (1-100). Calibrated so the
 *  defaults match the original hand-tuned counts. */
export function particleCount(season: Season, width: number, density: number) {
    const perPx = { winter: 1 / 400, autumn: 1 / 450, summer: 1 / 900 }[season]
    return Math.min(400, Math.max(4, Math.round(width * perPx * density)))
}
