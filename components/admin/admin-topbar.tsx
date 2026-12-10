"use client"

import { Fragment } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, ExternalLink, Menu, Search } from "lucide-react"
import { UserMenu } from "@/components/auth/user-menu"
import { adminBreadcrumbs } from "@/components/admin/nav"

/**
 * Admin top bar: breadcrumbs, command palette trigger, view-site and account menu.
 * (The old duplicate quick links and the shop cart are gone: the sidebar and palette cover navigation.)
 */
export function AdminTopbar({ user, onOpenMenu, onOpenPalette }: { user: any; onOpenMenu: () => void; onOpenPalette: () => void }) {
    const pathname = usePathname() ?? "/admin"
    const crumbs = adminBreadcrumbs(pathname)

    return (
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-black/70 backdrop-blur-xl">
            <div className="flex h-full items-center gap-3 px-4 sm:px-6 lg:px-8">
                <button
                    type="button"
                    onClick={onOpenMenu}
                    aria-label="Open menu"
                    className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white transition-colors hover:bg-white/10 md:hidden"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
                    <ol className="flex min-w-0 items-center gap-1.5 text-sm">
                        {crumbs.map((c, i) => {
                            const last = i === crumbs.length - 1
                            return (
                                <Fragment key={`${c.label}-${i}`}>
                                    <li className={last ? "flex min-w-0 items-center gap-1.5 font-medium text-white" : "hidden shrink-0 items-center gap-1.5 sm:flex"}>
                                        {i > 0 && <ChevronRight aria-hidden="true" className="hidden h-3.5 w-3.5 shrink-0 text-zinc-600 sm:block" />}
                                        {c.href && !last ? (
                                            <Link href={c.href} className="text-zinc-500 transition-colors hover:text-emerald-400">
                                                {c.label}
                                            </Link>
                                        ) : (
                                            <span aria-current={last ? "page" : undefined} className={last ? "truncate" : undefined}>{c.label}</span>
                                        )}
                                    </li>
                                </Fragment>
                            )
                        })}
                    </ol>
                </nav>

                <button
                    type="button"
                    onClick={onOpenPalette}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm text-zinc-500 transition-colors hover:border-emerald-500/30 hover:text-zinc-300 lg:w-64"
                    aria-label="Search pages and actions"
                >
                    <Search className="h-4 w-4" />
                    <span className="hidden flex-1 text-left lg:inline">Search or jump to...</span>
                    <kbd className="hidden rounded-md border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline">
                        Ctrl K
                    </kbd>
                </button>

                <Link
                    href="/"
                    className="hidden h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 text-sm font-medium text-zinc-300 transition-colors hover:border-emerald-500/30 hover:text-white sm:flex"
                >
                    <ExternalLink className="h-4 w-4" />
                    <span className="hidden xl:inline">View site</span>
                </Link>
                <UserMenu user={user} />
            </div>
        </header>
    )
}
