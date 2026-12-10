import { Shimmer } from "@/components/admin/ui"

// Shown instantly while any admin page's server data loads (previously the old page just froze).
export default function AdminLoading() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading">
            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                <Shimmer className="h-12 w-12 rounded-xl" />
                <div className="space-y-2">
                    <Shimmer className="h-7 w-56" />
                    <Shimmer className="h-4 w-80 max-w-[60vw]" />
                </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => (
                    <Shimmer key={i} className="h-28 rounded-2xl" />
                ))}
            </div>
            <div className="space-y-3 rounded-2xl border border-white/[0.06] bg-zinc-950/60 p-5">
                {Array.from({ length: 6 }, (_, i) => (
                    <Shimmer key={i} className="h-10" />
                ))}
            </div>
        </div>
    )
}
