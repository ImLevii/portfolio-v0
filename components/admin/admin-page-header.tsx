import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

// One emerald accent across the admin for a cohesive look. The `accent` prop is kept for API
// compatibility with existing pages, but every value renders the same emerald badge.
const EMERALD = "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-[0_0_18px_rgba(16,185,129,0.18)]"
const accents = {
    emerald: EMERALD,
    blue: EMERALD,
    purple: EMERALD,
    cyan: EMERALD,
    orange: EMERALD,
    pink: EMERALD,
} as const

interface AdminPageHeaderProps {
    title: ReactNode
    description?: ReactNode
    icon?: LucideIcon
    accent?: keyof typeof accents
    /** Buttons or status shown on the right (stacks below the title on small screens) */
    actions?: ReactNode
    /** Renders a back arrow linking here, for detail/edit pages */
    backHref?: string
}

/** Shared header for every admin page so titles, spacing and icon badges stay consistent. */
export function AdminPageHeader({ title, description, icon: Icon, accent = "emerald", actions, backHref }: AdminPageHeaderProps) {
    return (
        <div className="flex flex-col gap-4 border-b border-white/5 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
                {backHref && (
                    <Link
                        href={backHref}
                        aria-label="Back"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                )}
                {Icon && (
                    <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border", accents[accent])}>
                        <Icon className="h-6 w-6" />
                    </div>
                )}
                <div className="min-w-0">
                    <h1 className="truncate font-orbitron text-2xl font-bold tracking-tight text-white sm:text-[28px]">
                        {title}
                    </h1>
                    {description && <div className="mt-1 text-sm text-zinc-400">{description}</div>}
                </div>
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
        </div>
    )
}
