import type { Metadata } from "next"
import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { AdminShell } from "@/components/admin/admin-shell"
import type { AdminBadges } from "@/components/admin/nav"

export const metadata: Metadata = {
    title: "Admin | LEVIK.DEV",
    robots: { index: false, follow: false },
}

/** Sidebar badge counts. Cheap COUNT queries; never block the admin on failure. */
async function getBadges(): Promise<AdminBadges> {
    try {
        const [pendingOrders, openTickets, newMessages] = await Promise.all([
            db.order.count({ where: { status: "pending" } }),
            db.ticket.count({ where: { status: { not: "CLOSED" } } }),
            db.contactMessage.count({ where: { status: "NEW", isSpam: false } }),
        ])
        return { pendingOrders, openTickets, newMessages }
    } catch {
        return {}
    }
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const [session, badges] = await Promise.all([auth(), getBadges()])
    const role = (session?.user as { role?: string } | undefined)?.role

    if (role !== "ADMIN" && role !== "Admin") {
        redirect("/")
    }

    return (
        <AdminShell user={session?.user} badges={badges}>
            {children}
        </AdminShell>
    )
}
