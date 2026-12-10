"use server"

import { db } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { isAdminRole } from "@/lib/is-admin"

async function checkAdmin() {
    const session = await auth()
    // @ts-ignore
    if (!isAdminRole((session?.user as any)?.role)) {
        throw new Error("Unauthorized")
    }
}

export async function createCategory(formData: FormData) {
    await checkAdmin()

    const name = formData.get("name") as string
    const slug = formData.get("slug") as string
    const description = formData.get("description") as string
    const image = formData.get("image") as string // Optional URL
    const order = parseInt(formData.get("order") as string) || 0

    await db.category.create({
        data: {
            name,
            slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
            description,
            image,
            order
        },
    })

    revalidatePath("/admin/categories")
    revalidatePath("/admin/products/new")
    revalidatePath("/admin/products/[id]")
}

export async function updateCategory(id: string, formData: FormData) {
    await checkAdmin()

    const name = formData.get("name") as string
    const slug = formData.get("slug") as string
    const description = formData.get("description") as string
    const image = formData.get("image") as string
    const order = parseInt(formData.get("order") as string) || 0

    await db.category.update({
        where: { id },
        data: {
            name,
            slug,
            description,
            image,
            order
        },
    })

    revalidatePath("/admin/categories")
    revalidatePath("/admin/products/new")
    revalidatePath("/admin/products/[id]")
}

export async function deleteCategory(id: string) {
    await checkAdmin()

    await db.category.delete({
        where: { id },
    })

    revalidatePath("/admin/categories")
    revalidatePath("/admin/products/new")
    revalidatePath("/admin/products/[id]")
}

export async function updateCategoryOrder(id: string, newOrder: number) {
    await checkAdmin()

    await db.category.update({
        where: { id },
        data: { order: newOrder }
    })

    revalidatePath("/admin/categories")
}

/**
 * Products store their category as plain text. Create Category rows for any names products use
 * that don't exist yet, so the product form and shop category grid can offer them.
 */
export async function importProductCategories(): Promise<{ success: boolean; created?: number; error?: string }> {
    await checkAdmin()
    try {
        const [used, existing, last] = await Promise.all([
            db.product.findMany({ distinct: ["category"], select: { category: true } }),
            db.category.findMany({ select: { name: true, slug: true } }),
            db.category.findFirst({ orderBy: { order: "desc" }, select: { order: true } }),
        ])
        const names = new Set(existing.map((c) => c.name.toLowerCase()))
        const slugs = new Set(existing.map((c) => c.slug))
        const toSlug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "") || "category"

        let order = (last?.order ?? -1) + 1
        let created = 0
        for (const { category } of used) {
            const name = category.trim()
            if (!name || names.has(name.toLowerCase())) continue
            let slug = toSlug(name)
            for (let i = 2; slugs.has(slug); i++) slug = `${toSlug(name)}-${i}`
            await db.category.create({ data: { name, slug, order: order++ } })
            names.add(name.toLowerCase())
            slugs.add(slug)
            created++
        }

        revalidatePath("/admin/categories")
        revalidatePath("/admin/products")
        revalidatePath("/shop")
        return { success: true, created }
    } catch (error) {
        console.error("Failed to import product categories:", error)
        return { success: false, error: "Import failed" }
    }
}
