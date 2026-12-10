"use client"

import { useEffect, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminTopbar } from "@/components/admin/admin-topbar"
import { AdminCommandPalette } from "@/components/admin/admin-command-palette"
import type { AdminBadges } from "@/components/admin/nav"
import { cn } from "@/lib/utils"

const COLLAPSE_KEY = "admin-sidebar-collapsed"

/** Client frame for the admin area: sidebar (mobile drawer / collapsible rail), top bar, ⌘K palette. */
export function AdminShell({ user, badges = {}, children }: { user: any; badges?: AdminBadges; children: ReactNode }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const [paletteOpen, setPaletteOpen] = useState(false)
    const [collapsed, setCollapsed] = useState(false)
    const pathname = usePathname()

    // Restore the desktop rail preference
    useEffect(() => {
        setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1")
    }, [])
    const toggleCollapsed = () =>
        setCollapsed((c) => {
            localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1")
            return !c
        })

    // Close the mobile menu after navigating
    useEffect(() => {
        setMenuOpen(false)
    }, [pathname])

    // Ctrl/⌘+K opens the command palette from anywhere in the admin
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault()
                setPaletteOpen((o) => !o)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    // While the mobile menu is open: Escape closes it and the page behind doesn't scroll
    useEffect(() => {
        if (!menuOpen) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMenuOpen(false)
        }
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        window.addEventListener("keydown", onKey)
        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener("keydown", onKey)
        }
    }, [menuOpen])

    return (
        <div className="admin-scope min-h-screen bg-black font-sans text-white selection:bg-emerald-500/30">
            {/* Background layers, fixed so they don't shift with page length */}
            <div aria-hidden="true" className={cn("pointer-events-none fixed inset-0 transition-[left] duration-300", collapsed ? "md:left-[72px]" : "md:left-64")}>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-900/20 via-black to-black" />
                <div className="absolute inset-0 bg-grid-pattern opacity-[0.15] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
                <div className="absolute -top-40 right-0 h-80 w-80 rounded-full bg-emerald-500/[0.07] blur-3xl" />
                <div className="absolute left-1/4 top-1/4 h-2 w-2 rounded-full bg-emerald-500 opacity-20 animate-float" />
                <div className="absolute left-3/4 top-3/4 h-3 w-3 rounded-full bg-emerald-500 opacity-10 animate-float [animation-delay:2s]" />
            </div>

            <AdminSidebar
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                collapsed={collapsed}
                onToggleCollapsed={toggleCollapsed}
                badges={badges}
                user={user}
            />

            <div className={cn("relative transition-[padding] duration-300", collapsed ? "md:pl-[72px]" : "md:pl-64")}>
                <AdminTopbar user={user} onOpenMenu={() => setMenuOpen(true)} onOpenPalette={() => setPaletteOpen(true)} />
                <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    {/* key: replay the entrance animation on each page */}
                    <div key={pathname} className="admin-page-enter mx-auto w-full max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>

            <AdminCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </div>
    )
}
