"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Archive, Download, Inbox, Loader2, Mail, Reply, ShieldAlert, Star, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { AdminPanel, EmptyState, StatusPill, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/ui"
import { ConfirmAction, FilterTabs, SearchField } from "@/components/admin/ui-client"
import { showTerminalToast } from "@/components/global/terminal-toast"
import {
    deleteMessages,
    setMessageSpam,
    setMessageStarred,
    setMessageStatus,
    updateMessageNotes,
    type ActionResult,
} from "@/app/admin/messages/actions"

export type ContactMessageRow = {
    id: string
    name: string
    email: string
    subject: string
    message: string
    status: string
    starred: boolean
    isSpam: boolean
    tags: string[]
    notes: string | null
    ip: string | null
    userAgent: string | null
    referrer: string | null
    createdAt: string
    updatedAt: string
    readAt: string | null
    repliedAt: string | null
}

type Filter = "inbox" | "unread" | "starred" | "replied" | "archived" | "spam"

const statusTone = { NEW: "emerald", READ: "zinc", REPLIED: "blue", ARCHIVED: "amber" } as const

function matches(m: ContactMessageRow, f: Filter) {
    switch (f) {
        case "inbox": return !m.isSpam && m.status !== "ARCHIVED"
        case "unread": return !m.isSpam && m.status === "NEW"
        case "starred": return !m.isSpam && m.starred
        case "replied": return !m.isSpam && m.status === "REPLIED"
        case "archived": return !m.isSpam && m.status === "ARCHIVED"
        case "spam": return m.isSpam
    }
}

const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`

function exportCsv(rows: ContactMessageRow[]) {
    const head = ["Date", "Name", "Email", "Subject", "Message", "Status", "Starred", "Spam", "Tags", "Notes", "IP"]
    const lines = rows.map((m) =>
        [m.createdAt, m.name, m.email, m.subject, m.message, m.status, m.starred, m.isSpam, m.tags.join(";"), m.notes, m.ip].map(csvCell).join(","),
    )
    const blob = new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = `contact-messages-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
}

export function MessagesManager({ messages }: { messages: ContactMessageRow[] }) {
    const router = useRouter()
    const [filter, setFilter] = useState<Filter>("inbox")
    const [query, setQuery] = useState("")
    const [activeId, setActiveId] = useState<string | null>(null)
    const [selected, setSelected] = useState<Set<string>>(new Set())
    const [pending, startTransition] = useTransition()

    const counts = useMemo(() => {
        const c = {} as Record<Filter, number>
        for (const f of ["inbox", "unread", "starred", "replied", "archived", "spam"] as Filter[]) c[f] = messages.filter((m) => matches(m, f)).length
        return c
    }, [messages])

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        return messages.filter(
            (m) =>
                matches(m, filter) &&
                (!q || [m.name, m.email, m.subject, m.message, m.notes ?? "", m.tags.join(" ")].some((s) => s.toLowerCase().includes(q))),
        )
    }, [messages, filter, query])

    const active = messages.find((m) => m.id === activeId) ?? null
    const allSelected = visible.length > 0 && visible.every((m) => selected.has(m.id))

    const run = (fn: () => Promise<ActionResult>, ok?: string) =>
        startTransition(async () => {
            const res = await fn()
            if (!res.success) {
                showTerminalToast.error("ACTION FAILED", res.error)
                return
            }
            if (ok) showTerminalToast.success("DONE", ok)
            router.refresh()
        })

    const open = (m: ContactMessageRow) => {
        setActiveId(m.id)
        if (m.status === "NEW") run(() => setMessageStatus([m.id], "READ"))
    }

    const toggle = (id: string) =>
        setSelected((prev) => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })

    const ids = [...selected]
    const afterBulk = () => setSelected(new Set())

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="overflow-x-auto">
                    <FilterTabs
                        value={filter}
                        onChange={(f) => { setFilter(f); setSelected(new Set()) }}
                        options={[
                            { value: "inbox", label: "Inbox", count: counts.inbox },
                            { value: "unread", label: "Unread", count: counts.unread },
                            { value: "starred", label: "Starred", count: counts.starred },
                            { value: "replied", label: "Replied", count: counts.replied },
                            { value: "archived", label: "Archived", count: counts.archived },
                            { value: "spam", label: "Spam", count: counts.spam },
                        ]}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <SearchField value={query} onChange={setQuery} placeholder="Search name, email, text, tags…" className="w-full lg:w-72" />
                    <button type="button" className={adminSecondaryButton} onClick={() => exportCsv(visible)} disabled={!visible.length}>
                        <Download className="h-4 w-4" /> CSV
                    </button>
                </div>
            </div>

            {selected.size > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-2.5 text-sm text-zinc-200">
                    <span className="mr-2 font-medium">{selected.size} selected</span>
                    <button className={adminSecondaryButton} disabled={pending} onClick={() => { run(() => setMessageStatus(ids, "READ")); afterBulk() }}>Mark read</button>
                    <button className={adminSecondaryButton} disabled={pending} onClick={() => { run(() => setMessageStatus(ids, "NEW")); afterBulk() }}>Mark unread</button>
                    <button className={adminSecondaryButton} disabled={pending} onClick={() => { run(() => setMessageStatus(ids, "ARCHIVED")); afterBulk() }}>Archive</button>
                    <button className={adminSecondaryButton} disabled={pending} onClick={() => { run(() => setMessageSpam(ids, filter !== "spam")); afterBulk() }}>
                        {filter === "spam" ? "Not spam" : "Spam"}
                    </button>
                    <ConfirmAction
                        trigger={<button className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20"><Trash2 className="h-4 w-4" />Delete</button>}
                        title={`Delete ${selected.size} message${selected.size === 1 ? "" : "s"}?`}
                        description="This permanently removes them. This can't be undone."
                        successMessage="Messages deleted"
                        action={async () => { const r = await deleteMessages(ids); if (r.success) { afterBulk(); router.refresh() } return r }}
                    />
                </div>
            )}

            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <AdminPanel>
                    {visible.length === 0 ? (
                        <EmptyState icon={Inbox} title="No messages" description={query ? "Nothing matches your search." : "Messages sent from the contact form will show up here."} />
                    ) : (
                        <ul className="max-h-[70vh] divide-y divide-white/[0.06] overflow-y-auto">
                            <li className="flex items-center gap-3 px-4 py-2 text-xs text-zinc-500">
                                <input type="checkbox" aria-label="Select all" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(visible.map((m) => m.id)))} className="accent-emerald-500" />
                                {visible.length} message{visible.length === 1 ? "" : "s"}
                            </li>
                            {visible.map((m) => (
                                <li key={m.id} className={cn("flex items-start gap-3 px-4 py-3 transition-colors hover:bg-white/[0.03]", activeId === m.id && "bg-emerald-500/[0.06]")}>
                                    <input type="checkbox" aria-label={`Select message from ${m.name}`} checked={selected.has(m.id)} onChange={() => toggle(m.id)} className="mt-1 accent-emerald-500" />
                                    <button type="button" onClick={() => open(m)} className="min-w-0 flex-1 text-left">
                                        <div className="flex items-center gap-2">
                                            {m.status === "NEW" && <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" aria-label="Unread" />}
                                            <span className={cn("truncate text-sm", m.status === "NEW" ? "font-semibold text-white" : "text-zinc-300")}>{m.name}</span>
                                            <span className="ml-auto shrink-0 text-[11px] text-zinc-500">{new Date(m.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="truncate text-sm text-zinc-300">{m.subject}</p>
                                        <p className="truncate text-xs text-zinc-500">{m.message}</p>
                                    </button>
                                    <button type="button" aria-label={m.starred ? "Unstar" : "Star"} disabled={pending} onClick={() => run(() => setMessageStarred([m.id], !m.starred))} className="mt-0.5 text-zinc-500 hover:text-amber-400">
                                        <Star className={cn("h-4 w-4", m.starred && "fill-amber-400 text-amber-400")} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </AdminPanel>

                <AdminPanel>
                    {active ? (
                        <MessageDetail key={active.id} message={active} pending={pending} run={run} onDeleted={() => setActiveId(null)} />
                    ) : (
                        <EmptyState icon={Mail} title="Select a message" description="Pick a message on the left to read and manage it." />
                    )}
                </AdminPanel>
            </div>
        </div>
    )
}

function MessageDetail({
    message: m,
    pending,
    run,
    onDeleted,
}: {
    message: ContactMessageRow
    pending: boolean
    run: (fn: () => Promise<ActionResult>, ok?: string) => void
    onDeleted: () => void
}) {
    const router = useRouter()
    const [notes, setNotes] = useState(m.notes ?? "")
    const [tags, setTags] = useState(m.tags.join(", "))
    const dirty = notes !== (m.notes ?? "") || tags !== m.tags.join(", ")
    const replyHref = `mailto:${m.email}?subject=${encodeURIComponent(m.subject.toLowerCase().startsWith("re:") ? m.subject : `Re: ${m.subject}`)}`

    return (
        <div className="space-y-5 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="break-words text-lg font-semibold text-white">{m.subject}</h3>
                    <p className="text-sm text-zinc-400">
                        {m.name} · <a href={`mailto:${m.email}`} className="text-emerald-400 hover:underline">{m.email}</a>
                    </p>
                    <p className="text-xs text-zinc-500">{new Date(m.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                    {m.isSpam && <StatusPill tone="red">Spam</StatusPill>}
                    <StatusPill tone={statusTone[m.status as keyof typeof statusTone] ?? "zinc"}>{m.status}</StatusPill>
                </div>
            </div>

            <div className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.06] bg-black/40 p-4 text-sm text-zinc-200">{m.message}</div>

            <div className="flex flex-wrap gap-2">
                <a href={replyHref} onClick={() => run(() => setMessageStatus([m.id], "REPLIED"))} className={adminPrimaryButton}>
                    <Reply className="h-4 w-4" /> Reply
                </a>
                <button className={adminSecondaryButton} disabled={pending} onClick={() => run(() => setMessageStatus([m.id], m.status === "ARCHIVED" ? "READ" : "ARCHIVED"))}>
                    <Archive className="h-4 w-4" /> {m.status === "ARCHIVED" ? "Unarchive" : "Archive"}
                </button>
                <button className={adminSecondaryButton} disabled={pending} onClick={() => run(() => setMessageSpam([m.id], !m.isSpam))}>
                    <ShieldAlert className="h-4 w-4" /> {m.isSpam ? "Not spam" : "Mark spam"}
                </button>
                <ConfirmAction
                    trigger={<button className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20"><Trash2 className="h-4 w-4" />Delete</button>}
                    title="Delete this message?"
                    description="This permanently removes it. This can't be undone."
                    successMessage="Message deleted"
                    action={async () => { const r = await deleteMessages([m.id]); if (r.success) { onDeleted(); router.refresh() } return r }}
                />
            </div>

            <div className="space-y-3 border-t border-white/[0.06] pt-4">
                <label className="block text-xs font-medium text-zinc-400">
                    Tags (comma separated)
                    <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="client, quote, follow-up" className="mt-1 h-10 w-full rounded-xl border border-white/10 bg-black/40 px-3 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none" />
                </label>
                <label className="block text-xs font-medium text-zinc-400">
                    Private notes
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Only visible to admins" className="mt-1 w-full resize-y rounded-xl border border-white/10 bg-black/40 p-3 text-sm text-white placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none" />
                </label>
                <button className={adminSecondaryButton} disabled={!dirty || pending} onClick={() => run(() => updateMessageNotes(m.id, notes, tags.split(",")), "Notes saved")}>
                    {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save notes
                </button>
            </div>

            <dl className="grid gap-x-4 gap-y-1 border-t border-white/[0.06] pt-4 text-xs text-zinc-500 sm:grid-cols-[auto_1fr]">
                {m.ip && (<><dt>IP</dt><dd className="font-mono text-zinc-400">{m.ip}</dd></>)}
                {m.referrer && (<><dt>Referrer</dt><dd className="truncate text-zinc-400">{m.referrer}</dd></>)}
                {m.userAgent && (<><dt>Browser</dt><dd className="truncate text-zinc-400">{m.userAgent}</dd></>)}
                {m.readAt && (<><dt>Read</dt><dd className="text-zinc-400">{new Date(m.readAt).toLocaleString()}</dd></>)}
                {m.repliedAt && (<><dt>Replied</dt><dd className="text-zinc-400">{new Date(m.repliedAt).toLocaleString()}</dd></>)}
            </dl>
        </div>
    )
}
