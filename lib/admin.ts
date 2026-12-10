import { db } from "@/lib/db"
import { startOfDay, startOfWeek, startOfMonth, startOfYear, format, subDays, subWeeks, subMonths, subYears } from "date-fns"

export async function getRevenueData() {
    const orders = await db.order.findMany({
        where: { status: "completed" },
        orderBy: { createdAt: "asc" }
    })

    // Helper to group and sum
    const groupOrders = (orders: any[], formatStr: string) => {
        const grouped = orders.reduce((acc, order) => {
            const date = format(order.createdAt, formatStr)
            acc[date] = (acc[date] || 0) + order.amount
            return acc
        }, {} as Record<string, number>)

        return Object.entries(grouped).map(([name, total]) => ({
            name,
            total: (total as number) / 100 // Convert cents to dollars
        }))
    }

    // Daily (last 30 days)
    const dailyData = groupOrders(
        orders.filter(o => o.createdAt >= subDays(new Date(), 30)),
        "MMM dd"
    )

    // Weekly (last 12 weeks)
    // For weekly, we might want "Week of X"
    const weeklyData = groupOrders(
        orders.filter(o => o.createdAt >= subWeeks(new Date(), 12)),
        "yyyy-'W'ww"
    )

    // Monthly (last 12 months)
    const monthlyData = groupOrders(
        orders.filter(o => o.createdAt >= subMonths(new Date(), 12)),
        "MMM yyyy"
    )

    // Yearly (all time)
    const yearlyData = groupOrders(orders, "yyyy")

    return {
        daily: dailyData,
        weekly: weeklyData,
        monthly: monthlyData,
        yearly: yearlyData
    }
}

export async function getDashboardStats() {
    const now = new Date()
    const last30 = subDays(now, 30)
    const prev30 = subDays(now, 60)

    // Everything in parallel (the revenue total used to run after the rest)
    const [
        revenueData,
        productCount,
        listedCount,
        orderCount,
        customerCount,
        totalRevenue,
        revenueLast30,
        revenuePrev30,
        ordersLast30,
        ordersPrev30,
        pendingOrders,
        openTickets,
        recentOrders,
        newestUsers,
    ] = await Promise.all([
        getRevenueData(),
        db.product.count(),
        db.product.count({ where: { isListed: true } }),
        db.order.count({ where: { status: "completed" } }),
        db.user.count({ where: { role: "CUSTOMER" } }),
        db.order.aggregate({ where: { status: "completed" }, _sum: { amount: true } }),
        db.order.aggregate({ where: { status: "completed", createdAt: { gte: last30 } }, _sum: { amount: true } }),
        db.order.aggregate({ where: { status: "completed", createdAt: { gte: prev30, lt: last30 } }, _sum: { amount: true } }),
        db.order.count({ where: { status: "completed", createdAt: { gte: last30 } } }),
        db.order.count({ where: { status: "completed", createdAt: { gte: prev30, lt: last30 } } }),
        db.order.count({ where: { status: "pending" } }),
        db.ticket.count({ where: { status: { not: "CLOSED" } } }),
        db.order.findMany({
            take: 6,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                amount: true,
                status: true,
                createdAt: true,
                paymentMethod: true,
                user: { select: { name: true, email: true } },
                _count: { select: { items: true } },
            },
        }),
        // User has no createdAt; cuid ids are time-ordered, so id desc approximates "newest"
        db.user.findMany({ take: 5, orderBy: { id: "desc" }, select: { id: true, name: true, email: true, image: true, role: true } }),
    ])

    const pct = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : null)
    const rev30 = (revenueLast30._sum.amount || 0) / 100
    const revPrev = (revenuePrev30._sum.amount || 0) / 100

    return {
        revenueData,
        stats: {
            totalRevenue: (totalRevenue._sum.amount || 0) / 100,
            revenueLast30: rev30,
            revenueDelta: pct(rev30, revPrev),
            ordersDelta: pct(ordersLast30, ordersPrev30),
            productCount,
            listedCount,
            orderCount,
            customerCount,
            pendingOrders,
            openTickets,
        },
        recentOrders,
        newestUsers,
    }
}
