import NextAuth from "next-auth"
import { NextResponse } from "next/server"
import authConfig from "@/auth.config"

const { auth } = NextAuth(authConfig)

// The site is served from levik.dev; the project's default *.vercel.app production domain
// would otherwise keep working as a duplicate site (and sign-ins there set cookies on the
// wrong domain). /api is excluded by the matcher below, so webhooks that still target the
// old URL keep working. Preview deployments are unaffected (VERCEL_ENV !== "production").
const CANONICAL_HOST = "levik.dev"

export default auth((req) => {
    const host = req.headers.get("host") ?? ""
    if (process.env.VERCEL_ENV === "production" && host.endsWith(".vercel.app")) {
        const url = new URL(req.nextUrl.pathname + req.nextUrl.search, `https://${CANONICAL_HOST}`)
        return NextResponse.redirect(url, 308)
    }

    const isLoggedIn = !!req.auth
    const isAuthRoute = req.nextUrl.pathname.startsWith("/auth")
    const isAdminRoute = req.nextUrl.pathname.startsWith("/admin")

    // Allow auth routes always
    if (isAuthRoute) {
        return
    }

    // Protect admin routes
    if (isAdminRoute) {
        if (!isLoggedIn) {
            return NextResponse.redirect(new URL("/auth/signin", req.nextUrl))
        }

        // @ts-ignore
        const userRole = req.auth?.user?.role || "CUSTOMER"
        if (userRole !== "ADMIN" && userRole !== "Admin") {
            return NextResponse.redirect(new URL("/", req.nextUrl))
        }
    }
})

// Optionally, don't invoke Middleware on some paths
export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
