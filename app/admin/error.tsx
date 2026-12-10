"use client"

import { useEffect } from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw } from "lucide-react"
import { AdminPanel, adminPrimaryButton, adminSecondaryButton } from "@/components/admin/ui"

// Keeps the sidebar/top bar usable when a single admin page fails to render.
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error("Admin page error:", error)
    }, [error])

    return (
        <AdminPanel className="mx-auto max-w-xl">
            <div className="flex flex-col items-center gap-4 px-6 py-14 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
                    <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                    <h1 className="text-lg font-semibold text-white">This page failed to load</h1>
                    <p className="mt-1 text-sm text-zinc-500">
                        {error.message && !error.digest ? error.message : "A server error occurred. Your data is safe; try again."}
                    </p>
                    {error.digest && <p className="mt-2 font-mono text-[11px] text-zinc-600">ref: {error.digest}</p>}
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={reset} className={adminPrimaryButton}>
                        <RotateCcw className="h-4 w-4" /> Try again
                    </button>
                    <Link href="/admin" className={adminSecondaryButton}>
                        Dashboard
                    </Link>
                </div>
            </div>
        </AdminPanel>
    )
}
