"use server"

import { updatePresence, getOnlineCount } from "@/actions/presence"
import { getTicket } from "@/actions/tickets"
import { getAnnouncement } from "@/actions/announcements"
import { getRecentMessages } from "@/actions/chat"

/**
 * Single round-trip for the live chat widget's poll loop.
 * Previously the client issued 4-5 sequential server actions per tick
 * (each its own function invocation + DB round-trip). This batches them
 * into one invocation and runs the reads in parallel.
 */
export async function pollChat(presenceId: string | null, ticketId: string | null) {
    if (presenceId) await updatePresence(presenceId)

    const [online, ticket, messages, announcement] = await Promise.all([
        getOnlineCount(),
        ticketId ? getTicket(ticketId) : Promise.resolve(null),
        ticketId ? Promise.resolve(null) : getRecentMessages(),
        getAnnouncement(),
    ])

    return { count: online.count, ticket, messages, announcement }
}
