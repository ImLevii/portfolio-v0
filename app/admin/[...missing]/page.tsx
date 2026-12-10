import { notFound } from "next/navigation"

// Unknown /admin/* URLs render the admin not-found page inside the admin shell
// (instead of falling through to the storefront 404).
export default function AdminCatchAll() {
    notFound()
}
