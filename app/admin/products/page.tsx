import Link from "next/link"
import { Plus, ShoppingBag } from "lucide-react"
import { db } from "@/lib/db"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { ProductsTable } from "@/components/admin/products-table"
import { adminPrimaryButton } from "@/components/admin/ui"

export const metadata = { title: "Products | Admin" }

export default async function AdminProductsPage() {
    const products = await db.product.findMany({
        orderBy: { createdAt: "desc" },
        select: { id: true, name: true, price: true, salePrice: true, isSale: true, image: true, category: true, isListed: true, duration: true },
    })

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Products"
                description="Manage what's listed in the shop."
                icon={ShoppingBag}
                actions={
                    <Link href="/admin/products/new" className={adminPrimaryButton}>
                        <Plus className="h-4 w-4" /> Add product
                    </Link>
                }
            />
            <ProductsTable products={products} />
        </div>
    )
}
