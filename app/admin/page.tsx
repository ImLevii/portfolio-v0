import Link from "next/link"
import {
    ArrowRight,
    CheckCircle2,
    DollarSign,
    FolderKanban,
    Headphones,
    LayoutDashboard,
    Package,
    ShoppingBag,
    Snowflake,
    TicketPercent,
    UserPlus,
    Users,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { getDashboardStats } from "@/lib/admin"
import { RevenueChart } from "@/components/admin/revenue-chart"
import { StatsCard } from "@/components/admin/stats-card"
import { SystemStatus } from "@/components/admin/system-status"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { AdminPanel, EmptyState, PanelHeader, StatusPill } from "@/components/admin/ui"

export const dynamic = "force-dynamic"

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

const QUICK_ACTIONS = [
    { label: "Add product", href: "/admin/products/new", icon: ShoppingBag },
    { label: "Create coupon", href: "/admin/coupons", icon: TicketPercent },
    { label: "Edit projects", href: "/admin/projects", icon: FolderKanban },
    { label: "Seasonal effects", href: "/admin/seasonal", icon: Snowflake },
]

export default async function AdminDashboard() {
    const { revenueData, stats, recentOrders, newestUsers } = await getDashboardStats()

    const attention = [
        stats.pendingOrders > 0 && {
            label: `${stats.pendingOrders} pending order${stats.pendingOrders === 1 ? "" : "s"}`,
            hint: "Awaiting payment confirmation",
            href: "/admin/orders",
            icon: Package,
        },
        stats.openTickets > 0 && {
            label: `${stats.openTickets} open support ticket${stats.openTickets === 1 ? "" : "s"}`,
            hint: "Customers waiting for a reply",
            href: "/admin/support",
            icon: Headphones,
        },
        stats.productCount > 0 && stats.listedCount === 0 && {
            label: "No products are listed",
            hint: "The shop is empty for visitors",
            href: "/admin/products",
            icon: ShoppingBag,
        },
    ].filter(Boolean) as { label: string; hint: string; href: string; icon: typeof Package }[]

    const cards = [
        {
            title: "Total Revenue",
            value: money(stats.totalRevenue),
            icon: DollarSign,
            href: "/admin/orders",
            delta: stats.revenueDelta,
            hint: `${money(stats.revenueLast30)} last 30 days`,
        },
        {
            title: "Orders",
            value: stats.orderCount.toLocaleString(),
            icon: Package,
            href: "/admin/orders",
            delta: stats.ordersDelta,
            hint: stats.pendingOrders ? `${stats.pendingOrders} pending` : "completed",
        },
        { title: "Customers", value: stats.customerCount.toLocaleString(), icon: Users, href: "/admin/customers", hint: "registered accounts" },
        {
            title: "Products",
            value: stats.productCount.toLocaleString(),
            icon: ShoppingBag,
            href: "/admin/products",
            hint: `${stats.listedCount} listed`,
        },
    ]

    return (
        <div className="space-y-6">
            <AdminPageHeader title="Dashboard" description="Your store and site at a glance." icon={LayoutDashboard} actions={<SystemStatus />} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <Link
                        key={card.title}
                        href={card.href}
                        className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                    >
                        <StatsCard title={card.title} value={card.value} icon={card.icon} delta={card.delta} hint={card.hint} />
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">
                    <RevenueChart data={revenueData} />
                </div>

                <div className="space-y-6">
                    <AdminPanel>
                        <PanelHeader title="Needs attention" description="Items that need action" />
                        {attention.length === 0 ? (
                            <div className="flex items-center gap-3 px-5 py-6 text-sm text-zinc-400">
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                                All caught up. Nothing needs attention.
                            </div>
                        ) : (
                            <ul className="divide-y divide-white/[0.05]">
                                {attention.map((a) => (
                                    <li key={a.label}>
                                        <Link href={a.href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.03]">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                                                <a.icon className="h-4 w-4" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-medium text-white">{a.label}</span>
                                                <span className="block text-xs text-zinc-500">{a.hint}</span>
                                            </span>
                                            <ArrowRight className="h-4 w-4 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </AdminPanel>

                    <AdminPanel>
                        <PanelHeader title="Quick actions" />
                        <div className="grid grid-cols-2 gap-2 p-4">
                            {QUICK_ACTIONS.map((q) => (
                                <Link
                                    key={q.href}
                                    href={q.href}
                                    className="group flex flex-col gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-sm font-medium text-zinc-300 transition-all hover:border-emerald-500/30 hover:bg-emerald-500/[0.06] hover:text-white"
                                >
                                    <q.icon className="h-4 w-4 text-emerald-400" />
                                    {q.label}
                                </Link>
                            ))}
                        </div>
                    </AdminPanel>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <AdminPanel className="xl:col-span-2">
                    <PanelHeader
                        title="Recent orders"
                        icon={Package}
                        actions={
                            <Link href="/admin/orders" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
                                View all
                            </Link>
                        }
                    />
                    {recentOrders.length === 0 ? (
                        <EmptyState icon={Package} title="No orders yet" description="New purchases will show up here." />
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[520px] text-sm">
                                <tbody className="divide-y divide-white/[0.05]">
                                    {recentOrders.map((o) => (
                                        <tr key={o.id} className="transition-colors hover:bg-white/[0.02]">
                                            <td className="px-5 py-3 font-mono text-xs text-zinc-500">#{o.id.slice(-6)}</td>
                                            <td className="px-5 py-3">
                                                <div className="font-medium text-white">{o.user.name || "Guest"}</div>
                                                <div className="text-xs text-zinc-500">
                                                    {o._count.items} item{o._count.items === 1 ? "" : "s"}
                                                    {o.paymentMethod ? ` · ${o.paymentMethod.replace(/_/g, " ")}` : ""}
                                                </div>
                                            </td>
                                            <td className="px-5 py-3 font-mono font-semibold text-emerald-400">{money(o.amount / 100)}</td>
                                            <td className="px-5 py-3">
                                                <StatusPill tone={o.status === "completed" ? "emerald" : o.status === "pending" ? "amber" : "zinc"}>{o.status}</StatusPill>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3 text-right text-xs text-zinc-500">
                                                {formatDistanceToNow(o.createdAt, { addSuffix: true })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </AdminPanel>

                <AdminPanel>
                    <PanelHeader
                        title="Newest members"
                        icon={UserPlus}
                        actions={
                            <Link href="/admin/customers" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
                                Manage
                            </Link>
                        }
                    />
                    {newestUsers.length === 0 ? (
                        <EmptyState icon={Users} title="No users yet" />
                    ) : (
                        <ul className="divide-y divide-white/[0.05]">
                            {newestUsers.map((u) => (
                                <li key={u.id}>
                                    <Link href={`/admin/customers/${u.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.03]">
                                        {u.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={u.image} alt="" className="h-8 w-8 rounded-full object-cover ring-1 ring-white/10" />
                                        ) : (
                                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-white ring-1 ring-white/10">
                                                {(u.name ?? u.email ?? "?").charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-medium text-white">{u.name || "Unnamed"}</span>
                                            <span className="block truncate text-xs text-zinc-500">{u.email}</span>
                                        </span>
                                        <StatusPill tone={u.role === "ADMIN" || u.role === "Admin" ? "emerald" : "zinc"} dot={false}>
                                            {u.role.toLowerCase()}
                                        </StatusPill>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </AdminPanel>
            </div>

            <p className="text-center text-xs text-zinc-600">
                Tip: press <kbd className="rounded border border-white/10 px-1 font-mono">Ctrl K</kbd> to jump anywhere.
            </p>
        </div>
    )
}
