// Single source of truth for admin navigation: sidebar, breadcrumbs and the command palette.
import {
    CreditCard,
    FolderKanban,
    GalleryHorizontalEnd,
    Headphones,
    Inbox,
    LayoutDashboard,
    Megaphone,
    MessageSquare,
    Package,
    ShoppingBag,
    Snowflake,
    Tags,
    TicketPercent,
    Users,
    type LucideIcon,
} from "lucide-react"

export type AdminBadgeKey = "pendingOrders" | "openTickets" | "newMessages"
export type AdminBadges = Partial<Record<AdminBadgeKey, number>>

export type AdminNavLink = { href: string; label: string; icon: LucideIcon; badge?: AdminBadgeKey; keywords?: string }

export const ADMIN_NAV: { title: string; links: AdminNavLink[] }[] = [
    {
        title: "Overview",
        links: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, keywords: "home stats revenue" }],
    },
    {
        title: "Store",
        links: [
            { href: "/admin/products", label: "Products", icon: ShoppingBag, keywords: "shop items inventory" },
            { href: "/admin/categories", label: "Categories", icon: Tags },
            { href: "/admin/orders", label: "Orders", icon: Package, badge: "pendingOrders", keywords: "sales purchases" },
            { href: "/admin/coupons", label: "Coupons", icon: TicketPercent, keywords: "discount promo codes" },
            { href: "/admin/settings/payments", label: "Payments", icon: CreditCard, keywords: "stripe paypal crypto bank" },
        ],
    },
    {
        title: "Community",
        links: [
            { href: "/admin/customers", label: "Users & Roles", icon: Users, keywords: "customers members permissions" },
            { href: "/admin/chat", label: "Live Chat", icon: MessageSquare, keywords: "broadcast announcement" },
            { href: "/admin/sponsored", label: "Sponsored", icon: Megaphone, keywords: "ads messages" },
            { href: "/admin/messages", label: "Messages", icon: Inbox, badge: "newMessages", keywords: "contact form inbox email" },
            { href: "/admin/support", label: "Support Hub", icon: Headphones, badge: "openTickets", keywords: "tickets help" },
        ],
    },
    {
        title: "Site",
        links: [
            { href: "/admin/projects", label: "Projects", icon: FolderKanban, keywords: "portfolio cards" },
            { href: "/admin/carousel", label: "Carousel", icon: GalleryHorizontalEnd, keywords: "slides banner" },
            { href: "/admin/seasonal", label: "Seasonal Effects", icon: Snowflake, keywords: "snow audio music" },
        ],
    },
]

export const ADMIN_LINKS = ADMIN_NAV.flatMap((s) => s.links)

/** Dashboard matches exactly; other sections stay highlighted on their sub-pages (e.g. /admin/products/123). */
export function isAdminLinkActive(pathname: string | null, href: string) {
    if (!pathname) return false
    if (href === "/admin") return pathname === "/admin"
    return pathname === href || pathname.startsWith(`${href}/`)
}

/** Breadcrumb trail for an admin path, e.g. /admin/products/new -> Dashboard / Products / New. */
export function adminBreadcrumbs(pathname: string): { label: string; href?: string }[] {
    if (pathname === "/admin") return [{ label: "Dashboard" }]
    const section = [...ADMIN_LINKS]
        .filter((l) => l.href !== "/admin")
        .sort((a, b) => b.href.length - a.href.length)
        .find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    const crumbs: { label: string; href?: string }[] = [{ label: "Dashboard", href: "/admin" }]
    if (!section) return [...crumbs, { label: "Admin" }]
    const rest = pathname.slice(section.href.length).split("/").filter(Boolean)
    crumbs.push({ label: section.label, href: rest.length ? section.href : undefined })
    if (rest.length) crumbs.push({ label: rest[0] === "new" ? "New" : "Details" })
    return crumbs
}
