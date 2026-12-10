/** Admin role check shared by server actions, matching middleware.ts and app/admin/layout.tsx. */
export function isAdminRole(role: unknown): boolean {
    return role === "ADMIN" || role === "Admin"
}

/** Throws unless the current session is an admin. Call first in every admin server action:
 *  server actions are public HTTP endpoints, so UI-level protection is not enough. */
export async function requireAdmin() {
    const { auth } = await import("@/auth")
    const session = await auth()
    if (!isAdminRole((session?.user as { role?: string } | undefined)?.role)) {
        throw new Error("Unauthorized")
    }
}
