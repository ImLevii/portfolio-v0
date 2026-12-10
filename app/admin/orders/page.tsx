import { Package } from "lucide-react"
import { db } from "@/lib/db"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { OrdersTable } from "@/components/admin/orders-table"

export const metadata = { title: "Orders | Admin" }

export default async function AdminOrdersPage() {
    const orders = await db.order.findMany({
        include: {
            user: { select: { name: true, email: true } },
            items: { select: { id: true, product: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
    })

    return (
        <div className="space-y-6">
            <AdminPageHeader title="Orders" description="Review purchases and confirm manual payments." icon={Package} />
            <OrdersTable orders={orders} />
        </div>
    )
}
