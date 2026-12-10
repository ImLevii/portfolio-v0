"use client"

import { ShoppingCart } from "lucide-react"
import { Product } from "@/lib/products"
import useCart from "@/hooks/use-cart"
import { Button } from "@/components/ui/button"

export function AddToCartButton({ product }: { product: Product }) {
    const cart = useCart()

    return (
        <Button
            size="lg"
            className="w-full gap-3 md:w-auto glass-btn glass-btn--green transition-all duration-300 font-bold text-base text-white relative group"
            onClick={() => cart.addItem(product)}
        >
            <ShoppingCart className="h-5 w-5 text-green-500 group-hover:text-green-400 transition-colors" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600 font-orbitron tracking-wider group-hover:from-green-300 group-hover:to-emerald-500">
                ADD TO CART
            </span>
        </Button>
    )
}
