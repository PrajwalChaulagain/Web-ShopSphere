"use client"

import { useCart } from "@/contexts/cart-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { BASE_URL } from "@/lib/api"
import Link from "next/link"

export default function CartPage() {
    const { cart, isLoading, updateQuantity, removeFromCart, totalItems } = useCart()

    if (isLoading) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (!cart || cart.items.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6 px-4">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-12 h-12 text-slate-300" />
                </div>
                <div className="text-center space-y-2">
                    <h2 className="text-3xl font-black text-slate-900">Your bag is empty</h2>
                    <p className="text-slate-500">Looks like you haven't added anything yet</p>
                </div>
                <Button asChild className="rounded-xl h-12 px-8 font-bold text-lg">
                    <Link href="/">Explore Collections</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4 mb-10">
                    <h1 className="text-4xl font-black text-slate-900">Shopping Bag</h1>
                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold">
                        {totalItems} {totalItems === 1 ? 'item' : 'items'}
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {Array.isArray(cart.items) ? cart.items.map((item) => (
                            <div
                                key={item._id}
                                className="group flex flex-col sm:flex-row gap-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md"
                            >
                                <div className="relative aspect-[4/5] w-full sm:w-32 rounded-2xl overflow-hidden bg-slate-50">
                                    {item.product && typeof item.product !== 'string' && item.product.images && item.product.images[0] ? (
                                        <img 
                                            src={item.product.images[0].startsWith('http') ? item.product.images[0] : `${BASE_URL}${item.product.images[0]}`} 
                                            alt={item.product.name} 
                                            className="w-full h-full object-cover" 
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-slate-100" />
                                    )}
                                </div>

                                <div className="flex-1 flex flex-col justify-between py-1">
                                    <div className="flex justify-between items-start gap-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors cursor-pointer">
                                                <Link href={`/product/${typeof item.product === 'string' ? item.product : item.product._id}`}>{typeof item.product === 'string' ? 'Product' : item.product.name}</Link>
                                            </h3>
                                            <p className="text-sm text-slate-400 capitalize">{typeof item.product === 'string' ? '' : (item.product.category as string)}</p>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(typeof item.product === 'string' ? item.product : item.product._id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                                            <button
                                                onClick={() => updateQuantity(typeof item.product === 'string' ? item.product : item.product._id, Math.max(1, item.quantity - 1))}
                                                className="p-2 hover:bg-slate-100 transition-colors"
                                            >
                                                <Minus className="w-4 h-4 text-slate-600" />
                                            </button>
                                            <span className="w-10 text-center font-bold text-slate-900">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(typeof item.product === 'string' ? item.product : item.product._id, item.quantity + 1)}
                                                className="p-2 hover:bg-slate-100 transition-colors"
                                            >
                                                <Plus className="w-4 h-4 text-slate-600" />
                                            </button>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-sm text-slate-400 line-through font-medium">{formatPrice(item.price * item.quantity * 1.2)}</p>
                                            <p className="text-xl font-black text-slate-900">{formatPrice(item.price * item.quantity)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : null}
                    </div>

                    {/* Checkout Summary */}
                    <div className="lg:col-span-1">
                        <Card className="rounded-3xl border-slate-100 shadow-xl overflow-hidden sticky top-24">
                            <CardHeader className="bg-slate-900 text-white py-6">
                                <CardTitle className="text-xl font-black">Order Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <div className="flex justify-between text-slate-500 font-medium">
                                        <span>Subtotal</span>
                                        <span>{formatPrice(cart.totalPrice)}</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500 font-medium">
                                        <span>Shipping</span>
                                        <span className="text-green-600">FREE</span>
                                    </div>
                                    <div className="flex justify-between text-slate-500 font-medium">
                                        <span>Tax Estimate</span>
                                        <span>{formatPrice(0)}</span>
                                    </div>
                                    <div className="pt-4 border-t border-slate-100 flex justify-between">
                                        <span className="text-xl font-black text-slate-900">Total</span>
                                        <span className="text-2xl font-black text-primary">{formatPrice(cart.totalPrice)}</span>
                                    </div>
                                </div>

                                <div className="pt-4 space-y-3">
                                    <Button asChild className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg shadow-xl shadow-primary/20 group">
                                        <Link href="/checkout">
                                            Go to Checkout
                                            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </Button>
                                    <Button variant="ghost" asChild className="w-full h-12 text-slate-400 font-bold hover:text-slate-900 rounded-xl">
                                        <Link href="/">Continue Shopping</Link>
                                    </Button>
                                </div>

                                <div className="pt-4 flex items-center justify-center gap-6">
                                    <img src="/images/esewa-logo.svg" alt="eSewa" className="h-8 w-auto" />
                                    <div className="w-px h-6 bg-slate-100" />
                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Secure Checkout</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
