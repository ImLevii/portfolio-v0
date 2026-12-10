"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { auth } from "@/auth"
import { isAdminRole } from "@/lib/is-admin"

// These actions were callable without authentication (anyone could swap wallet addresses /
// bank details or read secret keys). Every one now requires an admin session.
async function requireAdmin() {
    const session = await auth()
    if (!isAdminRole((session?.user as any)?.role)) throw new Error("Unauthorized")
}

export async function updatePaymentMethod(
    id: string,
    data: {
        isEnabled?: boolean
        config?: string
    }
) {
    try {
        await requireAdmin()
        await db.paymentMethod.update({
            where: { id },
            data,
        })

        revalidatePath("/admin/settings/payments")
        return { success: true }
    } catch (error) {
        console.error("Failed to update payment method:", error)
        return { success: false, error: "Failed to update payment method" }
    }
}

export async function getPaymentMethods() {
    await requireAdmin()
    try {
        let methods = await db.paymentMethod.findMany({
            orderBy: { name: "asc" },
        })

        if (methods.length === 0) {
            // Seed default payment methods
            const defaults = [
                {
                    name: "stripe",
                    displayName: "Stripe",
                    isEnabled: false,
                    config: JSON.stringify({ publishableKey: "", secretKey: "" })
                },
                {
                    name: "paypal",
                    displayName: "PayPal",
                    isEnabled: false,
                    config: JSON.stringify({ clientId: "", clientSecret: "" })
                },
                {
                    name: "crypto",
                    displayName: "Crypto",
                    isEnabled: false,
                    config: JSON.stringify({ walletAddress: "" })
                },
                {
                    name: "bank_transfer",
                    displayName: "Bank Transfer",
                    isEnabled: false,
                    config: JSON.stringify({ bankName: "", accountNumber: "" })
                }
            ]

            for (const method of defaults) {
                await db.paymentMethod.create({ data: method })
            }

            methods = await db.paymentMethod.findMany({
                orderBy: { name: "asc" },
            })
        }

        return methods
    } catch (error) {
        console.error("Failed to fetch payment methods:", error)
        return []
    }
}
