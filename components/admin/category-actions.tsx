"use client"

// Client-side triggers for the Categories page. Building the trigger element here (instead of
// passing it from the server page through Radix's asChild Slot) avoids a hydration mismatch.

import { DownloadCloud, Trash2 } from "lucide-react"
import { deleteCategory, importProductCategories } from "@/app/admin/categories/actions"
import { adminIconButton, adminSecondaryButton } from "@/components/admin/ui"
import { ConfirmAction } from "@/components/admin/ui-client"
import { cn } from "@/lib/utils"

export function ImportCategoriesButton({ names }: { names: string[] }) {
    const n = names.length
    return (
        <ConfirmAction
            destructive={false}
            title={`Create ${n} categor${n === 1 ? "y" : "ies"}?`}
            description={`This adds ${names.map((x) => `"${x}"`).join(", ")} to your categories. Existing products keep their category.`}
            confirmLabel="Import"
            successMessage="Categories imported."
            action={importProductCategories}
            trigger={
                <button type="button" className={cn(adminSecondaryButton, "shrink-0 border-amber-500/30 text-amber-200 hover:bg-amber-500/10")}>
                    <DownloadCloud className="h-4 w-4" /> Import from products
                </button>
            }
        />
    )
}

export function DeleteCategoryButton({ id, name, productCount }: { id: string; name: string; productCount: number }) {
    return (
        <ConfirmAction
            title={`Delete "${name}"?`}
            description={
                productCount > 0
                    ? `${productCount} product${productCount === 1 ? " uses" : "s use"} this category. They keep the name, but it will no longer be selectable in the product form or shown in the shop grid.`
                    : "This category will be removed from the shop."
            }
            successMessage={`${name} deleted.`}
            action={() => deleteCategory(id)}
            trigger={
                <button type="button" className={cn(adminIconButton, "hover:bg-red-500/10 hover:text-red-400")} title="Delete" aria-label={`Delete ${name}`}>
                    <Trash2 className="h-4 w-4" />
                </button>
            }
        />
    )
}
