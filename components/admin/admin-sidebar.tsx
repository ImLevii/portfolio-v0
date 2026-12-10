"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronsLeft, ChevronsRight, LogOut, Shield, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { handleSignOut } from "@/app/actions"
import { ADMIN_NAV, isAdminLinkActive, type AdminBadges } from "@/components/admin/nav"

export { isAdminLinkActive } from "@/components/admin/nav"

interface AdminSidebarProps {
    open: boolean
    onClose: () => void
    collapsed: boolean
    onToggleCollapsed: () => void
    badges: AdminBadges
    user: { name?: string | null; email?: string | null; image?: string | null; role?: string } | undefined
}

export function AdminSidebar({ open, onClose, collapsed, onToggleCollapsed, badges, user }: AdminSidebarProps) {
    const pathname = usePathname()
    // The collapsed rail only applies on desktop; the mobile drawer is always full width
    const rail = collapsed

    return (
        <>
            {/* Mobile overlay */}
            <div
                aria-hidden="true"
                onClick={onClose}
                className={cn(
                    "fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-300 md:hidden",
                    open ? "opacity-100" : "pointer-events-none opacity-0",
                )}
            />

            <aside
                aria-label="Admin navigation"
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.06] bg-zinc-950/90 backdrop-blur-xl transition-[transform,width] duration-300 ease-in-out md:translate-x-0",
                    open ? "translate-x-0" : "-translate-x-full",
                    rail && "md:w-[72px]",
                )}
            >
                {/* Brand: same height as the top bar so their borders line up */}
                <div className={cn("flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] px-4", rail && "md:justify-center md:px-0")}>
                    <Link href="/admin" className="group flex items-center gap-2.5" aria-label="Admin dashboard">
                        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 font-orbitron text-sm font-black text-black shadow-[0_0_18px_rgba(16,185,129,0.45)]">
                            L
                        </span>
                        <span className={cn("font-orbitron text-lg font-bold tracking-wide text-white", rail && "md:hidden")}>
                            ADMIN<span className="text-emerald-400">.PANEL</span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="-mr-1 flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/5 hover:text-white md:hidden"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className={cn("flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]", rail && "md:px-2")}>
                    {ADMIN_NAV.map((section, i) => (
                        <div key={section.title} className={cn(i > 0 && "mt-5")}>
                            <p className={cn("mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600", rail && "md:sr-only")}>
                                {section.title}
                            </p>
                            {rail && i > 0 && <div aria-hidden="true" className="mx-3 mb-2 hidden h-px bg-white/[0.06] md:block" />}
                            <ul className="space-y-0.5">
                                {section.links.map((link) => {
                                    const Icon = link.icon
                                    const active = isAdminLinkActive(pathname, link.href)
                                    const count = link.badge ? badges[link.badge] ?? 0 : 0
                                    return (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                aria-current={active ? "page" : undefined}
                                                title={rail ? link.label : undefined}
                                                className={cn(
                                                    "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                                                    rail && "md:justify-center md:px-0 md:py-2.5",
                                                    active
                                                        ? "bg-emerald-500/[0.12] text-emerald-300"
                                                        : "text-zinc-400 hover:bg-white/[0.05] hover:text-white",
                                                )}
                                            >
                                                {active && (
                                                    <span aria-hidden="true" className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                                                )}
                                                <Icon className={cn("h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-110", active && "text-emerald-400")} />
                                                <span className={cn("flex-1 truncate", rail && "md:hidden")}>{link.label}</span>
                                                {count > 0 && (
                                                    <>
                                                        <span
                                                            className={cn(
                                                                "min-w-[20px] rounded-full bg-emerald-500/20 px-1.5 text-center text-[10px] font-bold leading-5 text-emerald-300",
                                                                rail && "md:hidden",
                                                            )}
                                                        >
                                                            {count > 99 ? "99+" : count}
                                                        </span>
                                                        {rail && (
                                                            <span aria-hidden="true" className="absolute right-3 top-1.5 hidden h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)] md:block" />
                                                        )}
                                                    </>
                                                )}
                                            </Link>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* User card + collapse control */}
                <div className={cn("shrink-0 space-y-2 border-t border-white/[0.06] p-3", rail && "md:px-2")}>
                    <div className={cn("flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-2.5", rail && "md:justify-center md:border-0 md:bg-transparent md:p-0")}>
                        <div className="relative shrink-0" title={rail ? `${user?.name ?? "Admin"} · Sign out` : undefined}>
                            {user?.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={user.image} alt="" className="h-9 w-9 rounded-full object-cover ring-1 ring-white/10" />
                            ) : (
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 font-orbitron text-sm font-bold text-white ring-1 ring-white/10">
                                    {(user?.name ?? user?.email ?? "A").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-zinc-950 bg-emerald-400" />
                        </div>
                        <div className={cn("min-w-0 flex-1", rail && "md:hidden")}>
                            <p className="truncate text-sm font-semibold text-white">{user?.name ?? "Admin"}</p>
                            <p className="flex items-center gap-1 text-[11px] text-emerald-400/80">
                                <Shield className="h-3 w-3" /> Administrator
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleSignOut()}
                            aria-label="Sign out"
                            title="Sign out"
                            className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400",
                                rail && "md:hidden",
                            )}
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                    {rail && (
                        <button
                            type="button"
                            onClick={() => handleSignOut()}
                            aria-label="Sign out"
                            title="Sign out"
                            className="hidden h-9 w-full items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-500/10 hover:text-red-400 md:flex"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
                        title={rail ? "Expand sidebar" : "Collapse sidebar"}
                        className="hidden h-8 w-full items-center justify-center gap-2 rounded-lg text-xs text-zinc-500 transition-colors hover:bg-white/[0.05] hover:text-white md:flex"
                    >
                        {rail ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" /> Collapse</>}
                    </button>
                </div>

                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-emerald-900/10 to-transparent" />
            </aside>
        </>
    )
}
