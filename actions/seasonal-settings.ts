"use server"

import { auth } from "@/auth"
import { db as prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"
import {
    DEFAULT_SEASONAL_SETTINGS,
    sanitizeSeasonalSettings,
    type SeasonalSettingsConfig,
} from "@/lib/seasonal"

export type { SeasonalMode, SeasonalSettingsConfig } from "@/lib/seasonal"

const KEY = "seasonal-effects"

export async function getSeasonalSettings(): Promise<SeasonalSettingsConfig> {
    try {
        const settings = await prisma.siteSettings.findUnique({ where: { key: KEY } })
        if (!settings) return DEFAULT_SEASONAL_SETTINGS
        return sanitizeSeasonalSettings(JSON.parse(settings.value))
    } catch (error: any) {
        const isPlanLimit = error?.code === "P6003" || error?.code === "P5000" || error?.message?.includes("planLimitReached")
        if (!isPlanLimit) {
            console.error("Failed to fetch seasonal settings:", error)
        }
        return DEFAULT_SEASONAL_SETTINGS
    }
}

export async function updateSeasonalSettings(data: Partial<SeasonalSettingsConfig>) {
    try {
        const session = await auth()
        const role = (session?.user as any)?.role
        // Same rule as middleware.ts, which admits both spellings to /admin
        if (role !== "ADMIN" && role !== "Admin") {
            return { success: false as const, error: "Unauthorized" }
        }

        const current = await getSeasonalSettings()
        const updated = sanitizeSeasonalSettings({ ...current, ...data })

        await prisma.siteSettings.upsert({
            where: { key: KEY },
            update: { value: JSON.stringify(updated) },
            create: { key: KEY, value: JSON.stringify(updated) },
        })

        // Settings are read in the root layout, so refresh every page (not just "/")
        revalidatePath("/", "layout")

        return { success: true as const, settings: updated }
    } catch (error) {
        console.error("Failed to update seasonal settings:", error)
        return { success: false as const, error: "Failed to update settings" }
    }
}
