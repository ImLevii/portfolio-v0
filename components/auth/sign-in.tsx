import Link from "next/link"
import { LogIn, UserPlus } from "lucide-react"
import { cn } from "@/lib/utils"

/** Navbar "Sign in" button (dark glass, blends with the nav). */
export function SignIn({ compact = false, isShop = false }: { compact?: boolean; isShop?: boolean }) {
    return (
        <Link
            href="/auth/signin"
            aria-label="Sign in"
            className={cn("nav-glass-btn", isShop ? "nav-glass-btn--green" : "nav-glass-btn--red")}
        >
            <LogIn className="h-[18px] w-[18px] shrink-0" />
            <span className={cn("nav-glass-btn__label", compact && "hidden md:inline")}>Sign in</span>
        </Link>
    )
}

/** Navbar "Register" button, shown to guests in place of the cart. */
export function Register({ compact = false }: { compact?: boolean }) {
    return (
        <Link href="/auth/signup" aria-label="Register" className="nav-glass-btn nav-glass-btn--green">
            <UserPlus className="h-[18px] w-[18px] shrink-0" />
            <span className={cn("nav-glass-btn__label", compact && "hidden md:inline")}>Register</span>
        </Link>
    )
}
