import Link from "next/link"
import { Metadata } from "next"
import { Pencil, Plus, Tags } from "lucide-react"
import { db } from "@/lib/db"
import { AdminPageHeader } from "@/components/admin/admin-page-header"
import { AdminPanel, EmptyState, PanelHeader, adminIconButton, adminPrimaryButton } from "@/components/admin/ui"
import { DeleteCategoryButton, ImportCategoriesButton } from "@/components/admin/category-actions"

export const metadata: Metadata = {
    title: "Categories | Admin",
    description: "Manage product categories",
}

export default async function CategoriesPage() {
    const [categories, productCategories] = await Promise.all([
        db.category.findMany({ orderBy: { order: "asc" } }),
        // Products store the category name as text; count products per name
        db.product.groupBy({ by: ["category"], _count: { _all: true } }),
    ])

    const usage = new Map(productCategories.map((p) => [p.category.toLowerCase(), p._count._all]))
    const known = new Set(categories.map((c) => c.name.toLowerCase()))
    const missing = productCategories.filter((p) => p.category.trim() && !known.has(p.category.toLowerCase()))

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Categories"
                description="Organize products in the shop."
                icon={Tags}
                actions={
                    <Link href="/admin/categories/new" className={adminPrimaryButton}>
                        <Plus className="h-4 w-4" /> Add category
                    </Link>
                }
            />

            {missing.length > 0 && (
                <AdminPanel className="border-amber-500/20">
                    <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-semibold text-white">
                                {missing.length} categor{missing.length === 1 ? "y is" : "ies are"} used by products but not created
                            </p>
                            <p className="mt-1 text-sm text-zinc-400">
                                The product form and shop category grid only offer created categories.
                            </p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {missing.map((m) => (
                                    <span key={m.category} className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-xs text-amber-300">
                                        {m.category} · {m._count._all}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <ImportCategoriesButton names={missing.map((m) => m.category)} />
                    </div>
                </AdminPanel>
            )}

            <AdminPanel>
                <PanelHeader title="All categories" description={`${categories.length} total · sorted by the "order" field`} />
                {categories.length === 0 ? (
                    <EmptyState
                        icon={Tags}
                        title="No categories yet"
                        description="Create one, or import the categories your products already use."
                        action={
                            <Link href="/admin/categories/new" className={adminPrimaryButton}>
                                <Plus className="h-4 w-4" /> Add category
                            </Link>
                        }
                    />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                            <thead className="text-[11px] uppercase tracking-wider text-zinc-500">
                                <tr className="border-b border-white/[0.06]">
                                    <th className="w-16 px-5 py-3 font-medium">Order</th>
                                    <th className="px-5 py-3 font-medium">Name</th>
                                    <th className="hidden px-5 py-3 font-medium md:table-cell">Slug</th>
                                    <th className="px-5 py-3 font-medium">Products</th>
                                    <th className="px-5 py-3 text-right font-medium">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.05]">
                                {categories.map((category) => {
                                    const count = usage.get(category.name.toLowerCase()) ?? 0
                                    return (
                                        <tr key={category.id} className="transition-colors hover:bg-white/[0.02]">
                                            <td className="px-5 py-3">
                                                <span className="rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-xs text-zinc-400">{category.order}</span>
                                            </td>
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-3">
                                                    {category.image ? (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img src={category.image} alt="" className="h-9 w-9 rounded-lg border border-white/10 object-cover" />
                                                    ) : (
                                                        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-zinc-900 text-zinc-600">
                                                            <Tags className="h-4 w-4" />
                                                        </span>
                                                    )}
                                                    <Link href={`/admin/categories/${category.id}`} className="font-medium text-white hover:text-emerald-300">
                                                        {category.name}
                                                    </Link>
                                                </div>
                                            </td>
                                            <td className="hidden px-5 py-3 font-mono text-xs text-zinc-500 md:table-cell">{category.slug}</td>
                                            <td className="px-5 py-3 text-zinc-400">{count}</td>
                                            <td className="px-5 py-3">
                                                <div className="flex justify-end gap-1">
                                                    <Link href={`/admin/categories/${category.id}`} className={adminIconButton} title="Edit" aria-label={`Edit ${category.name}`}>
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                    <DeleteCategoryButton id={category.id} name={category.name} productCount={count} />
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </AdminPanel>
        </div>
    )
}
