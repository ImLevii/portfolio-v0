"use client"

import { useMemo, useState } from "react"
import { Package } from "lucide-react"
import type { Order } from "@prisma/client"
import { OrderActions } from "@/components/admin/order-actions"
import { AdminPanel, EmptyState, StatusPill } from "@/components/admin/ui"
import { FilterTabs, SearchField } from "@/components/admin/ui-client"

export type AdminOrderRow = Order & {
    user: { name: string | null; email: string | null }
    items: { id: string; product: { name: string } }[]
}

type StatusFilter = "all" | "pending" | "completed"

export function OrdersTable({ orders }: { orders: AdminOrderRow[] }) {
    const [query, setQuery] = useState("")
    const [status, setStatus] = useState<StatusFilter>("all")

    const counts = useMemo(
        () => ({
            all: orders.length,
            pending: orders.filter((o) => o.status === "pending").length,
            completed: orders.filter((o) => o.status === "completed").length,
        }),
        [orders],
    )

    const rows = useMemo(() => {
        const q = query.trim().toLowerCase()
        return orders.filter((o) => {
            if (status !== "all" && o.status !== status) return false
            if (!q) return true
            return (
                o.id.toLowerCase().includes(q) ||
                (o.user.name ?? "").toLowerCase().includes(q) ||
                (o.user.email ?? "").toLowerCase().includes(q) ||
                o.items.some((i) => i.product.name.toLowerCase().includes(q))
            )
        })
    }, [orders, query, status])

    if (orders.length === 0) {
        return (
            <AdminPanel>
                <EmptyState icon={Package} title="No orders yet" description="When customers check out, their orders appear here." />
            </AdminPanel>
        )
    }

    return (
        <AdminPanel>
            <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                <SearchField value={query} onChange={setQuery} placeholder="Search by order, customer or product..." className="sm:max-w-sm sm:flex-1" />
                <FilterTabs
                    value={status}
                    onChange={setStatus}
                    options={[
                        { value: "all", label: "All", count: counts.all },
                        { value: "pending", label: "Pending", count: counts.pending },
                        { value: "completed", label: "Completed", count: counts.completed },
                    ]}
                />
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="text-[11px] uppercase tracking-wider text-zinc-500">
                        <tr className="border-b border-white/[0.06]">
                            <th className="px-5 py-3 font-medium">Order</th>
                            <th className="px-5 py-3 font-medium">Customer</th>
                            <th className="px-5 py-3 font-medium">Items</th>
                            <th className="px-5 py-3 font-medium">Total</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 font-medium">Date</th>
                            <th className="px-5 py-3 text-right font-medium">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                        {rows.map((o) => (
                            <tr key={o.id} className="transition-colors hover:bg-white/[0.02]">
                                <td className="whitespace-nowrap px-5 py-3">
                                    <div className="font-mono text-xs text-zinc-400">#{o.id.slice(-6)}</div>
                                    {o.paymentMethod && <div className="text-[11px] capitalize text-zinc-600">{o.paymentMethod.replace(/_/g, " ")}</div>}
                                </td>
                                <td className="px-5 py-3">
                                    <div className="font-medium text-white">{o.user.name || "Guest"}</div>
                                    <div className="text-xs text-zinc-500">{o.user.email}</div>
                                </td>
                                <td className="px-5 py-3">
                                    <div className="space-y-0.5">
                                        {o.items.map((item) => (
                                            <div key={item.id} className="flex items-center gap-1.5 text-xs text-zinc-300">
                                                <span className="h-1 w-1 rounded-full bg-emerald-500" />
                                                {item.product.name}
                                            </div>
                                        ))}
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-5 py-3 font-mono font-semibold text-emerald-400">
                                    ${(o.amount / 100).toFixed(2)}
                                    {o.couponCode && <div className="text-[11px] font-normal text-zinc-500">code {o.couponCode}</div>}
                                </td>
                                <td className="px-5 py-3">
                                    <StatusPill tone={o.status === "completed" ? "emerald" : o.status === "pending" ? "amber" : "zinc"}>{o.status}</StatusPill>
                                </td>
                                <td className="whitespace-nowrap px-5 py-3 text-xs text-zinc-400">
                                    {new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <OrderActions order={o} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-zinc-500">No orders match your filters.</p>}
            </div>
        </AdminPanel>
    )
}
