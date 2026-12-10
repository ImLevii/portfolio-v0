"use client"

import { useRouter } from "next/navigation"
import { ExternalLink, LogOut, Plus, ScrollText, Settings } from "lucide-react"
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command"
import { ADMIN_NAV } from "@/components/admin/nav"
import { handleSignOut } from "@/app/actions"

const QUICK_ACTIONS = [
    { label: "New product", href: "/admin/products/new", icon: Plus, keywords: "add create item" },
    { label: "New category", href: "/admin/categories/new", icon: Plus, keywords: "add create" },
    { label: "Create coupon", href: "/admin/coupons", icon: Plus, keywords: "discount code" },
    { label: "Add project card", href: "/admin/projects", icon: Plus, keywords: "portfolio" },
]

/** ⌘K / Ctrl+K palette: jump to any admin page or run a quick action. */
export function AdminCommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const router = useRouter()
    const go = (href: string) => {
        onOpenChange(false)
        router.push(href)
    }

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <CommandInput placeholder="Search pages and actions..." />
            <CommandList className="max-h-[60vh]">
                <CommandEmpty>No results found.</CommandEmpty>
                {ADMIN_NAV.map((section) => (
                    <CommandGroup key={section.title} heading={section.title}>
                        {section.links.map((link) => (
                            <CommandItem key={link.href} value={`${link.label} ${link.keywords ?? ""}`} onSelect={() => go(link.href)}>
                                <link.icon className="mr-2 h-4 w-4 text-emerald-400" />
                                {link.label}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                ))}
                <CommandSeparator />
                <CommandGroup heading="Quick actions">
                    {QUICK_ACTIONS.map((a) => (
                        <CommandItem key={a.label} value={`${a.label} ${a.keywords}`} onSelect={() => go(a.href)}>
                            <a.icon className="mr-2 h-4 w-4 text-emerald-400" />
                            {a.label}
                        </CommandItem>
                    ))}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Account">
                    <CommandItem value="view site storefront home" onSelect={() => go("/")}>
                        <ExternalLink className="mr-2 h-4 w-4" /> View site
                    </CommandItem>
                    <CommandItem value="my licenses" onSelect={() => go("/licenses")}>
                        <ScrollText className="mr-2 h-4 w-4" /> My licenses
                    </CommandItem>
                    <CommandItem value="account settings profile" onSelect={() => go("/settings")}>
                        <Settings className="mr-2 h-4 w-4" /> Account settings
                    </CommandItem>
                    <CommandItem
                        value="sign out logout"
                        onSelect={() => {
                            onOpenChange(false)
                            handleSignOut()
                        }}
                    >
                        <LogOut className="mr-2 h-4 w-4 text-red-400" /> Sign out
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </CommandDialog>
    )
}
