// Shared admin design-system primitives (server-safe: no hooks; interactive pieces live in ui-client.tsx): black glass surfaces, emerald accents.
// Keep page code declarative by composing these instead of re-styling every card/table.

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/** Primary call-to-action classes (use on <Link> or <button>). */
export const adminPrimaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all hover:from-emerald-500 hover:to-green-500 hover:shadow-[0_0_28px_rgba(16,185,129,0.45)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"

export const adminSecondaryButton =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"

/** Icon-only row action button. */
export const adminIconButton =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"

export function AdminPanel({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <section
            className={cn(
                "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/70 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl",
                className,
            )}
        >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
            {children}
        </section>
    )
}

export function PanelHeader({
    title,
    description,
    icon: Icon,
    actions,
    className,
}: {
    title: ReactNode
    description?: ReactNode
    icon?: LucideIcon
    actions?: ReactNode
    className?: string
}) {
    return (
        <div className={cn("flex flex-col gap-3 border-b border-white/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between", className)}>
            <div className="flex min-w-0 items-center gap-3">
                {Icon && (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                        <Icon className="h-[18px] w-[18px]" />
                    </div>
                )}
                <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-white">{title}</h2>
                    {description && <p className="text-xs text-zinc-500">{description}</p>}
                </div>
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    )
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: {
    icon: LucideIcon
    title: string
    description?: string
    action?: ReactNode
    className?: string
}) {
    return (
        <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-14 text-center", className)}>
            <div className="relative">
                <div aria-hidden="true" className="absolute inset-0 rounded-2xl bg-emerald-500/20 blur-xl" />
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/20 bg-zinc-900 text-emerald-400">
                    <Icon className="h-6 w-6" />
                </div>
            </div>
            <div>
                <p className="font-semibold text-white">{title}</p>
                {description && <p className="mt-1 max-w-sm text-sm text-zinc-500">{description}</p>}
            </div>
            {action}
        </div>
    )
}

const pillTones = {
    emerald: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
    amber: "border-amber-500/25 bg-amber-500/10 text-amber-400",
    red: "border-red-500/25 bg-red-500/10 text-red-400",
    blue: "border-sky-500/25 bg-sky-500/10 text-sky-400",
    zinc: "border-white/10 bg-white/[0.04] text-zinc-400",
} as const

export function StatusPill({ tone = "zinc", children, dot = true }: { tone?: keyof typeof pillTones; children: ReactNode; dot?: boolean }) {
    return (
        <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium", pillTones[tone])}>
            {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
            {children}
        </span>
    )
}

/** Skeleton block for loading states. */
export function Shimmer({ className }: { className?: string }) {
    return <div className={cn("animate-pulse rounded-lg bg-white/[0.06]", className)} />
}
