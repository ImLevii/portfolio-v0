"use client"

// Interactive admin primitives (hooks / dialogs). Presentational ones live in ui.tsx.

import { useState, useTransition, type ReactNode } from "react"
import { Loader2, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { showTerminalToast } from "@/components/global/terminal-toast"

export function SearchField({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
    return (
        <label className={cn("relative block", className)}>
            <span className="sr-only">{placeholder}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="h-10 w-full rounded-xl border border-white/10 bg-black/40 pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
        </label>
    )
}

/** Segmented filter (e.g. All / Listed / Hidden) with counts. */
export function FilterTabs<T extends string>({
    value,
    onChange,
    options,
}: {
    value: T
    onChange: (v: T) => void
    options: { value: T; label: string; count?: number }[]
}) {
    return (
        <div className="inline-flex rounded-xl border border-white/10 bg-black/40 p-1" role="tablist">
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    role="tab"
                    aria-selected={value === o.value}
                    onClick={() => onChange(o.value)}
                    className={cn(
                        "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                        value === o.value ? "bg-emerald-500/15 text-emerald-300" : "text-zinc-400 hover:text-white",
                    )}
                >
                    {o.label}
                    {o.count !== undefined && (
                        <span className={cn("rounded-md px-1.5 text-[10px]", value === o.value ? "bg-emerald-500/20" : "bg-white/[0.06]")}>{o.count}</span>
                    )}
                </button>
            ))}
        </div>
    )
}

type ActionResult = void | { success?: boolean; error?: string } | undefined

/**
 * Button that asks for confirmation, runs a (server) action, and toasts the outcome.
 * Use for every destructive action so nothing is deleted on a single misclick.
 */
export function ConfirmAction({
    trigger,
    title,
    description,
    confirmLabel = "Delete",
    successMessage,
    action,
    destructive = true,
}: {
    trigger: ReactNode
    title: string
    description: ReactNode
    confirmLabel?: string
    successMessage?: string
    action: () => Promise<ActionResult>
    destructive?: boolean
}) {
    const [open, setOpen] = useState(false)
    const [pending, startTransition] = useTransition()

    const run = () =>
        startTransition(async () => {
            try {
                const res = await action()
                if (res && res.success === false) {
                    showTerminalToast.error("ACTION FAILED", res.error || "Something went wrong.")
                    return
                }
                if (successMessage) showTerminalToast.success("DONE", successMessage)
                setOpen(false)
            } catch (e) {
                showTerminalToast.error("ACTION FAILED", e instanceof Error ? e.message : "Something went wrong.")
            }
        })

    return (
        <AlertDialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
            <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
            <AlertDialogContent className="border-white/10 bg-zinc-950">
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-white">{title}</AlertDialogTitle>
                    <AlertDialogDescription className="text-zinc-400">{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={pending} className="border-white/10 bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        disabled={pending}
                        onClick={(e) => {
                            e.preventDefault() // keep the dialog open until the action resolves
                            run()
                        }}
                        className={cn(destructive ? "bg-red-600 text-white hover:bg-red-500" : "bg-emerald-600 text-white hover:bg-emerald-500")}
                    >
                        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {confirmLabel}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

