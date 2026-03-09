"use client"

import { Star, ShoppingBag, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/utils"
import { useCart } from "@/contexts/cart-context"
import { useRouter } from "next/navigation"

interface Product {
  id: string
  name: string
  price: number
  image: string
  category: string
  rating: number
}

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter()
  const { addItem } = useCart()

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    })
    router.push("/cart")
  }

  return (
    <div className="group cursor-pointer">
      <div className="relative overflow-hidden rounded-lg bg-muted h-64 mb-4">
        <img
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <Button size="icon" variant="ghost" className="bg-white/90 hover:bg-white text-slate-900">
            <Heart className="w-5 h-5" />
          </Button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
          <span className="inline-block bg-primary text-primary-foreground px-3 py-1 rounded-full text-xs font-semibold">
            {product.category}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{product.name}</h3>

        <div className="flex items-center gap-1">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-slate-300"
                  }`}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{product.rating}</span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            <p className="text-lg font-bold text-foreground">{formatPrice(product.price)}</p>
            <p className="text-xs text-muted-foreground">Free shipping</p>
          </div>
          <Button size="sm" className="gap-2" onClick={handleAddToCart}>
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Add</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
