"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { productApi, ProductData } from "@/lib/api"
import { useCart } from "@/contexts/cart-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Heart, Star, ChevronLeft, ChevronRight, Truck, ShieldCheck, RotateCcw } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"

export default function ProductDetailPage() {
    const { id } = useParams() as { id: string }
    const [product, setProduct] = useState<ProductData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [quantity, setQuantity] = useState(1)
    const [activeImage, setActiveImage] = useState(0)
    const { addToCart } = useCart()

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await productApi.getById(id)
                setProduct(response.data.data || null)
            } catch (error) {
                console.error("Failed to fetch product:", error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchProduct()
    }, [id])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
                <h2 className="text-2xl font-bold">Product not found</h2>
                <Button asChild>
                    <Link href="/">Back to Shop</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <nav className="flex mb-8 text-sm font-medium text-slate-500">
                    <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                    <span className="mx-2">/</span>
                    <span className="text-slate-900 line-clamp-1">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                    {/* Image Gallery */}
                    <div className="space-y-4">
                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                            <img
                                src={product.images[activeImage] || "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1400&auto=format&fit=crop"}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                            {product.isFeatured && (
                                <Badge className="absolute top-4 left-4 bg-primary px-3 py-1 font-bold">FEAUTURED</Badge>
                            )}
                        </div>

                        {product.images.length > 1 && (
                            <div className="grid grid-cols-4 gap-4">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImage(idx)}
                                        className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? "border-primary shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                                            }`}
                                    >
                                        <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Details */}
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <div className="flex items-center gap-1 bg-slate-50 w-fit px-2 py-1 rounded-lg">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-bold text-slate-700">4.9</span>
                                <span className="text-xs text-slate-400 font-medium">(128 reviews)</span>
                            </div>

                            <h1 className="text-4xl font-black text-slate-900 leading-tight">
                                {product.name}
                            </h1>

                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-black text-primary">{formatPrice(product.price)}</span>
                                <span className="text-lg text-slate-400 line-through font-medium">{formatPrice(product.price * 1.2)}</span>
                                <Badge variant="outline" className="text-green-600 border-green-100 bg-green-50 font-bold">20% OFF</Badge>
                            </div>
                        </div>

                        <p className="text-lg text-slate-600 leading-relaxed italic border-l-4 border-slate-100 pl-4">
                            "{product.description}"
                        </p>

                        <div className="space-y-6 pt-6 border-t border-slate-100">
                            <div className="flex items-center gap-6">
                                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden h-12">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="px-4 hover:bg-slate-100 transition-colors font-bold text-slate-600"
                                    >
                                        -
                                    </button>
                                    <span className="w-12 text-center font-bold text-slate-900">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="px-4 hover:bg-slate-100 transition-colors font-bold text-slate-600"
                                    >
                                        +
                                    </button>
                                </div>

                                <span className={`text-sm font-bold ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
                                    {product.stock > 0 ? `In Stock (${product.stock} units)` : "Out of Stock"}
                                </span>
                            </div>

                            <div className="flex gap-4">
                                <Button
                                    onClick={() => addToCart(product, quantity)}
                                    disabled={product.stock === 0}
                                    className="flex-1 h-14 rounded-2xl bg-slate-900 hover:bg-primary text-white font-bold text-lg shadow-xl shadow-slate-900/10 transition-all active:scale-95"
                                >
                                    <ShoppingBag className="w-5 h-5 mr-3" />
                                    Add to Cart
                                </Button>
                                <Button variant="outline" size="icon" className="h-14 w-14 rounded-2xl border-slate-200 hover:text-primary transition-all">
                                    <Heart className="w-6 h-6" />
                                </Button>
                            </div>
                        </div>

                        {/* Features */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
                            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                                <Truck className="w-6 h-6 text-primary" />
                                <span className="text-xs font-bold text-slate-800 uppercase tracking-tight">Free Delivery</span>
                            </div>
                            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                                <ShieldCheck className="w-6 h-6 text-primary" />
                                <span className="text-xs font-bold text-slate-800 uppercase tracking-tight">2yr Warranty</span>
                            </div>
                            <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl text-center space-y-2">
                                <RotateCcw className="w-6 h-6 text-primary" />
                                <span className="text-xs font-bold text-slate-800 uppercase tracking-tight">Easy Return</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
