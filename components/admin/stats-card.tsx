import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
    title: string
    value: string | number
    icon: LucideIcon
    /** Secondary line under the value (e.g. "3 pending") */
    hint?: string
    /** Percent change vs the previous period; null/undefined hides the delta */
    delta?: number | null
    deltaLabel?: string
    /** Kept for API compatibility; every card uses the emerald accent */
    color?: "emerald" | "blue" | "purple" | "orange"
    /** @deprecated use hint */
    trend?: string
}

export function StatsCard({ title, value, icon: Icon, hint, delta, deltaLabel = "vs prev 30d", trend }: StatsCardProps) {
    const hasDelta = typeof delta === "number" && Number.isFinite(delta)
    const up = hasDelta && delta! >= 0

    return (
        <div className="group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/70 p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/30 hover:shadow-[0_12px_40px_-12px_rgba(16,185,129,0.35)]">
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-60 transition-opacity group-hover:opacity-100" />
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-40" />

            <div className="relative flex items-center justify-between">
                <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500 transition-colors group-hover:text-zinc-300">{title}</h3>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 transition-colors group-hover:bg-emerald-500 group-hover:text-black">
                    <Icon className="h-4 w-4" />
                </div>
            </div>

            <div className="relative mt-3">
                <div className="font-orbitron text-2xl font-bold tracking-wide text-white">{value}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    {hasDelta && (
                        <span className={cn("inline-flex items-center gap-0.5 font-semibold", up ? "text-emerald-400" : "text-red-400")}>
                            {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                            {Math.abs(delta!).toFixed(1)}%
                            <span className="font-normal text-zinc-600">{deltaLabel}</span>
                        </span>
                    )}
                    {(hint ?? trend) && <span className="text-zinc-500">{hint ?? trend}</span>}
                </div>
            </div>
        </div>
    )
}
