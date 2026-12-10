"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { Eye, EyeOff, Pencil, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { deleteProduct, toggleProductListing } from "@/app/admin/products/actions"
import { AdminPanel, EmptyState, StatusPill, adminIconButton, adminPrimaryButton } from "@/components/admin/ui"
import { ConfirmAction, FilterTabs, SearchField } from "@/components/admin/ui-client"
import { showTerminalToast } from "@/components/global/terminal-toast"
import { cn } from "@/lib/utils"

export type AdminProductRow = {
    id: string
    name: string
    price: number
    salePrice: number | null
    isSale: boolean
    image: string
    category: string
    isListed: boolean
    duration: number | null
}

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`

export function ProductsTable({ products }: { products: AdminProductRow[] }) {
    const [query, setQuery] = useState("")
    const [filter, setFilter] = useState<"all" | "listed" | "hidden">("all")

    const counts = useMemo(
        () => ({ all: products.length, listed: products.filter((p) => p.isListed).length, hidden: products.filter((p) => !p.isListed).length }),
        [products],
    )
    const rows = useMemo(() => {
        const q = query.trim().toLowerCase()
        return products.filter(
            (p) =>
                (filter === "all" || (filter === "listed" ? p.isListed : !p.isListed)) &&
                (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)),
        )
    }, [products, query, filter])

    if (products.length === 0) {
        return (
            <AdminPanel>
                <EmptyState
                    icon={ShoppingBag}
                    title="No products yet"
                    description="Add your first product to start selling in the shop."
                    action={
                        <Link href="/admin/products/new" className={adminPrimaryButton}>
                            <Plus className="h-4 w-4" /> Add product
                        </Link>
                    }
                />
            </AdminPanel>
        )
    }

    return (
        <AdminPanel>
            <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
                <SearchField value={query} onChange={setQuery} placeholder="Search products or categories..." className="sm:max-w-xs sm:flex-1" />
                <FilterTabs
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { value: "all", label: "All", count: counts.all },
                        { value: "listed", label: "Listed", count: counts.listed },
                        { value: "hidden", label: "Hidden", count: counts.hidden },
                    ]}
                />
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="text-[11px] uppercase tracking-wider text-zinc-500">
                        <tr className="border-b border-white/[0.06]">
                            <th className="px-5 py-3 font-medium">Product</th>
                            <th className="px-5 py-3 font-medium">Price</th>
                            <th className="px-5 py-3 font-medium">Category</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                        {rows.map((p) => (
                            <ProductRow key={p.id} product={p} />
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-zinc-500">No products match your filters.</p>}
            </div>
        </AdminPanel>
    )
}

function ProductRow({ product: p }: { product: AdminProductRow }) {
    const [pending, startTransition] = useTransition()
    const [imgFailed, setImgFailed] = useState(false)
    const onSale = p.isSale && p.salePrice != null && p.salePrice < p.price

    const toggle = () =>
        startTransition(async () => {
            try {
                await toggleProductListing(p.id, !p.isListed)
                showTerminalToast.success(p.isListed ? "PRODUCT HIDDEN" : "PRODUCT LISTED", p.name)
            } catch {
                showTerminalToast.error("UPDATE FAILED", "Could not change the listing.")
            }
        })

    return (
        <tr className={cn("group transition-colors hover:bg-white/[0.02]", pending && "opacity-60")}>
            <td className="px-5 py-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-zinc-900">
                        {p.image && !imgFailed ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={p.image}
                                alt=""
                                className="h-full w-full object-cover"
                                loading="lazy"
                                onError={() => setImgFailed(true)}
                                // The image can fail before hydration attaches onError: check once on mount
                                ref={(el) => {
                                    if (el && el.complete && el.naturalWidth === 0) setImgFailed(true)
                                }}
                            />
                        ) : (
                            <ShoppingBag className="h-4 w-4 text-zinc-600" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="block truncate font-medium text-white hover:text-emerald-300">
                            {p.name}
                        </Link>
                        <span className="text-xs text-zinc-500">{p.duration ? `${p.duration}-day license` : "Lifetime license"}</span>
                    </div>
                </div>
            </td>
            <td className="px-5 py-3 font-mono">
                {onSale ? (
                    <div className="flex flex-col">
                        <span className="font-semibold text-emerald-400">{money(p.salePrice!)}</span>
                        <span className="text-xs text-zinc-600 line-through">{money(p.price)}</span>
                    </div>
                ) : (
                    <span className="font-semibold text-emerald-400">{money(p.price)}</span>
                )}
            </td>
            <td className="px-5 py-3">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-zinc-300">{p.category}</span>
            </td>
            <td className="px-5 py-3">
                <div className="flex flex-wrap gap-1.5">
                    <StatusPill tone={p.isListed ? "emerald" : "zinc"}>{p.isListed ? "Listed" : "Hidden"}</StatusPill>
                    {onSale && <StatusPill tone="amber" dot={false}>Sale</StatusPill>}
                </div>
            </td>
            <td className="px-5 py-3">
                <div className="flex justify-end gap-1">
                    <button
                        type="button"
                        onClick={toggle}
                        disabled={pending}
                        className={adminIconButton}
                        title={p.isListed ? "Hide from shop" : "List in shop"}
                        aria-label={p.isListed ? `Hide ${p.name} from shop` : `List ${p.name} in shop`}
                    >
                        {p.isListed ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4" />}
                    </button>
                    <Link href={`/admin/products/${p.id}`} className={adminIconButton} title="Edit" aria-label={`Edit ${p.name}`}>
                        <Pencil className="h-4 w-4" />
                    </Link>
                    <ConfirmAction
                        title={`Delete "${p.name}"?`}
                        description="This permanently removes the product. Products that have been purchased can't be deleted; hide them instead."
                        successMessage={`${p.name} deleted.`}
                        action={() => deleteProduct(p.id)}
                        trigger={
                            <button type="button" className={cn(adminIconButton, "hover:bg-red-500/10 hover:text-red-400")} title="Delete" aria-label={`Delete ${p.name}`}>
                                <Trash2 className="h-4 w-4" />
                            </button>
                        }
                    />
                </div>
            </td>
        </tr>
    )
}
