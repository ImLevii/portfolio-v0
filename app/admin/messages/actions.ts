"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { requireAdmin } from "@/lib/is-admin"

export type ActionResult = { success: true } | { success: false; error: string }

const STATUSES = ["NEW", "READ", "REPLIED", "ARCHIVED"] as const
const idsSchema = z.array(z.string().min(1)).min(1).max(200)

function revalidate() {
    revalidatePath("/admin/messages")
    revalidatePath("/admin", "layout") // sidebar unread badge
}

async function run(fn: () => Promise<unknown>, fallback: string): Promise<ActionResult> {
    try {
        await requireAdmin()
        await fn()
        revalidate()
        return { success: true }
    } catch (error) {
        console.error(fallback, error)
        return { success: false, error: error instanceof Error && error.message === "Unauthorized" ? "Unauthorized" : fallback }
    }
}

export async function setMessageStatus(ids: string[], status: (typeof STATUSES)[number]) {
    return run(async () => {
        const list = idsSchema.parse(ids)
        const s = z.enum(STATUSES).parse(status)
        await db.contactMessage.updateMany({
            where: { id: { in: list } },
            data: {
                status: s,
                ...(s === "READ" ? { readAt: new Date() } : {}),
                ...(s === "REPLIED" ? { repliedAt: new Date(), readAt: new Date() } : {}),
            },
        })
    }, "Could not update status")
}

export async function setMessageStarred(ids: string[], starred: boolean) {
    return run(async () => {
        await db.contactMessage.updateMany({ where: { id: { in: idsSchema.parse(ids) } }, data: { starred } })
    }, "Could not update star")
}

export async function setMessageSpam(ids: string[], isSpam: boolean) {
    return run(async () => {
        await db.contactMessage.updateMany({
            where: { id: { in: idsSchema.parse(ids) } },
            data: { isSpam, ...(isSpam ? { status: "ARCHIVED" } : {}) },
        })
    }, "Could not update spam flag")
}

export async function updateMessageNotes(id: string, notes: string, tags: string[]) {
    return run(async () => {
        const cleanTags = [...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10)
        await db.contactMessage.update({
            where: { id: z.string().min(1).parse(id) },
            data: { notes: notes.trim().slice(0, 5000) || null, tags: cleanTags.map((t) => t.slice(0, 30)) },
        })
    }, "Could not save notes")
}

export async function deleteMessages(ids: string[]) {
    return run(async () => {
        await db.contactMessage.deleteMany({ where: { id: { in: idsSchema.parse(ids) } } })
    }, "Could not delete messages")
}
