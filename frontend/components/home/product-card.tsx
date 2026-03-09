"use client"

import Image from "next/image"
import { BASE_URL } from "@/lib/api"
import Link from "next/link"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Heart, Eye } from "lucide-react"
import { useState } from "react"
import { useCart } from "@/contexts/cart-context"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { cn, formatPrice } from "@/lib/utils"

interface ProductCardProps {
  product: {
    _id: string
    name: string
    description: string
    price: number
    stock: number
    images: string[]
    category?: {
      _id: string
      name: string
      slug: string
    }
    isFeatured?: boolean
  }
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const { addToCart } = useCart()

  const rawImage = product.images?.[0]
  const imageUrl = rawImage
    ? (rawImage.startsWith('http') ? rawImage : `${BASE_URL}${rawImage}`)
    : "/placeholder-product.jpg"
  const isOutOfStock = product.stock === 0
  const isLowStock = product.stock > 0 && product.stock <= 5

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isOutOfStock) {
      toast.error("Product is out of stock")
      return
    }

    setIsLoading(true)
    try {
      await addToCart(product as any, 1)
      toast.success(`${product.name} added to cart!`, {
        description: "Continue shopping or checkout",
        action: {
          label: "View Cart",
          onClick: () => window.location.href = "/cart"
        }
      })
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add to cart")
    } finally {
      setIsLoading(false)
    }
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsWishlisted(!isWishlisted)
    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist")
  }

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    window.location.href = `/product/${product._id}`
  }

  return (
    <Card className={cn(
      "group relative overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5",
      className
    )}>
      {/* Action Buttons - Moved OUTSIDE the Link but still positioned absolutely */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
        <Button
          size="icon"
          variant="secondary"
          className="h-9 w-9 rounded-full bg-background/90 backdrop-blur hover:bg-background shadow-sm"
          onClick={handleWishlist}
        >
          <Heart className={cn(
            "h-4 w-4 transition-colors",
            isWishlisted && "fill-red-500 text-red-500"
          )} />
        </Button>
        <Button
          size="icon"
          variant="secondary"
          className="h-9 w-9 rounded-full bg-background/90 backdrop-blur hover:bg-background shadow-sm"
          onClick={handleQuickView}
        >
          <Eye className="h-4 w-4" />
        </Button>
      </div>

      <Link href={`/product/${product._id}`} className="block">
        {/* Image Container */}
        <div className="relative aspect-square overflow-hidden bg-accent/50">
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-all duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />

          {/* Overlay on Hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
            {product.isFeatured && (
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                Featured
              </Badge>
            )}
            {isOutOfStock && (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
            {isLowStock && !isOutOfStock && (
              <Badge variant="secondary" className="bg-orange-500/90 text-white">
                Only {product.stock} left
              </Badge>
            )}
          </div>
        </div>

        {/* Product Info */}
        <CardContent className="p-4 space-y-2">
          {product.category && (
            <p className="text-xs font-medium text-primary uppercase tracking-wide">
              {product.category.name}
            </p>
          )}

          <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors min-h-[3rem]">
            {product.name}
          </h3>

          <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
            {product.description}
          </p>
        </CardContent>

        {/* Footer info (price) - keeping inside link */}
        <CardFooter className="p-4 pt-0 flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-foreground">
              {formatPrice(product.price)}
            </p>
            {product.stock > 0 && (
              <p className="text-xs text-muted-foreground">
                {product.stock} in stock
              </p>
            )}
          </div>
        </CardFooter>
      </Link>

      {/* Cart Buttons - OUTSIDE the Link */}
      <div className="absolute bottom-4 left-4 right-4 z-20 translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
        <Button
          className="w-full bg-primary/90 backdrop-blur hover:bg-primary shadow-lg"
          onClick={handleAddToCart}
          disabled={isLoading || isOutOfStock}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              <span>Adding...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
            </div>
          )}
        </Button>
      </div>

      <div className="lg:hidden absolute bottom-4 right-4 z-20">
        <Button
          variant="outline"
          size="sm"
          className="bg-background/80 backdrop-blur"
          onClick={handleAddToCart}
          disabled={isLoading || isOutOfStock}
        >
          <ShoppingCart className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
}
