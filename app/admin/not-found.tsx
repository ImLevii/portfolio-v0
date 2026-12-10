import Link from "next/link"
import { SearchX } from "lucide-react"
import { AdminPanel, EmptyState, adminPrimaryButton } from "@/components/admin/ui"

export default function AdminNotFound() {
    return (
        <AdminPanel className="mx-auto max-w-xl">
            <EmptyState
                icon={SearchX}
                title="Not found"
                description="This item may have been deleted, or the link is wrong."
                action={
                    <Link href="/admin" className={adminPrimaryButton}>
                        Back to dashboard
                    </Link>
                }
            />
        </AdminPanel>
    )
}
