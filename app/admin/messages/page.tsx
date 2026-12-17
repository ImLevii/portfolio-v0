import { Inbox } from "lucide-react"
import { db } from "@/lib/db"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { MessagesManager, type ContactMessageRow } from "@/components/admin/messages-manager"

export const dynamic = "force-dynamic"

export default async function MessagesAdminPage() {
    let rows: ContactMessageRow[] = []
    let loadError: string | null = null
    try {
        const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 500 })
        rows = messages.map((m) => ({
            ...m,
            createdAt: m.createdAt.toISOString(),
            updatedAt: m.updatedAt.toISOString(),
            readAt: m.readAt?.toISOString() ?? null,
            repliedAt: m.repliedAt?.toISOString() ?? null,
        }))
    } catch (error) {
        console.error("Failed to load contact messages:", error)
        loadError =
            (error as { code?: string })?.code === "P2021"
                ? "The ContactMessage table doesn't exist yet. Run `npx prisma migrate deploy` to create it."
                : "Could not load messages from the database."
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader title="Messages" description="Contact form submissions from the homepage." icon={Inbox} />
            {loadError ? (
                <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-5 text-red-300">{loadError}</div>
            ) : (
                <MessagesManager messages={rows} />
            )}
        </div>
    )
}
