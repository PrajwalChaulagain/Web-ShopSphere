"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/contexts/cart-context"
import { useAuth } from "@/contexts/auth-context"
import { orderApi, paymentAPI, BASE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Truck, CreditCard, ChevronLeft, CheckCircle2 } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { toast } from "sonner"
import Link from "next/link"

export default function CheckoutPage() {
    const router = useRouter()
    const { cart, clearCart } = useCart()
    const { user, setUser } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState<'esewa' | 'cod'>('esewa')
    const [pointsToRedeem, setPointsToRedeem] = useState("0")

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        address: "",
        city: "",
        state: "",
        phoneNumber: ""
    })

    // Redirect to cart if empty (must be in useEffect, not during render)
    useEffect(() => {
        if (!isSuccess && (!cart || cart.items.length === 0)) {
            router.push("/cart")
        }
    }, [cart, isSuccess, router])

    // Show nothing while redirecting
    if (!cart || cart.items.length === 0) {
        if (isSuccess) return null
        return null
    }

    const availablePoints = Math.max(0, user?.loyaltyPoints || 0)
    const maxRedeemablePoints = Math.floor(availablePoints / 100) * 100
    const parsedPointsToRedeem = Number(pointsToRedeem) || 0
    const loyaltyPointsToRedeem = Math.min(Math.max(0, parsedPointsToRedeem), maxRedeemablePoints)
    const loyaltyDiscountPercent = Math.min(Math.floor(loyaltyPointsToRedeem / 100) * 10, 100)
    const loyaltyDiscountAmount = Number(((cart.totalPrice * loyaltyDiscountPercent) / 100).toFixed(2))
    const payableTotal = Number(Math.max(0, cart.totalPrice - loyaltyDiscountAmount).toFixed(2))

    const getProductImageSrc = (images?: string[]) => {
        const firstImage = images?.[0]
        if (!firstImage) return "/placeholder-product.jpg"
        return firstImage.startsWith("http") ? firstImage : `${BASE_URL}${firstImage}`
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target
        setFormData(prev => ({ ...prev, [id]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            // Step 1: Create the order
            const response = await orderApi.create({
                shippingAddress: formData,
                paymentMethod,
                pointsToRedeem: loyaltyPointsToRedeem,
            })

            const order = response.data?.data
            const loyaltySummary = response.data?.loyalty

            if (user && loyaltySummary && typeof loyaltySummary.currentBalance === "number") {
                setUser({
                    ...user,
                    loyaltyPoints: loyaltySummary.currentBalance,
                })
            }

            if (paymentMethod === 'esewa' && order?._id) {
                // Step 2a: eSewa - initiate payment and redirect to eSewa portal
                try {
                    sessionStorage.setItem('pendingEsewaOrderId', order._id)
                    const paymentRes = await paymentAPI.initiateEsewa(order._id)
                    const { paymentUrl, formData: esewaFormData } = paymentRes.data.data

                    // Create a hidden form and submit it to eSewa payment gateway
                    const form = document.createElement('form')
                    form.method = 'POST'
                    form.action = paymentUrl

                    Object.entries(esewaFormData).forEach(([key, value]) => {
                        const input = document.createElement('input')
                        input.type = 'hidden'
                        input.name = key
                        input.value = String(value)
                        form.appendChild(input)
                    })

                    document.body.appendChild(form)
                    form.submit()
                    // User will be redirected to eSewa — no need to set isSuccess here
                    return
                } catch (paymentError: any) {
                    toast.error("Failed to initiate eSewa payment. Your order has been created — please retry payment.")
                    setIsSubmitting(false)
                    return
                }
            } else {
                // Step 2b: COD - show success popup and redirect to orders
                if (response) {
                    sessionStorage.removeItem('pendingEsewaOrderId')
                    setIsSuccess(true)
                    clearCart()
                    toast.success("Order placed successfully! Redirecting to your orders...")
                    setTimeout(() => {
                        router.push("/orders")
                    }, 1200)
                    return
                }
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || error.message || "Failed to place order")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isSuccess) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-8 px-4 text-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
                    <div className="relative bg-white p-6 rounded-full shadow-2xl border border-primary/20">
                        <CheckCircle2 className="w-24 h-24 text-primary" />
                    </div>
                </div>
                <div className="space-y-4 max-w-md">
                    <h1 className="text-4xl font-black text-slate-900">Success!</h1>
                    <p className="text-lg text-slate-600 font-medium leading-relaxed">
                        Your order has been placed and is being processed. We'll notify you when it's on the way!
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                    <Button asChild className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg">
                        <Link href="/orders">View Orders</Link>
                    </Button>
                    <Button asChild variant="ghost" className="flex-1 h-14 rounded-2xl text-slate-500 font-bold hover:text-slate-900">
                        <Link href="/">Back to Shop</Link>
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <Link href="/cart" className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-primary mb-8 group">
                    <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                    Return to Bag
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Checkout Form */}
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Checkout</h1>
                            <p className="text-slate-500 font-medium">Complete your order details below</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <Card className="rounded-3xl border-slate-100 shadow-sm overflow-hidden">
                                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <Truck className="w-5 h-5 text-primary" />
                                        <CardTitle className="text-lg font-bold">Shipping Information</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-8 grid gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName" className="font-bold text-slate-700">Full Name</Label>
                                        <Input id="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="John Doe" required className="h-12 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="font-bold text-slate-700">Email</Label>
                                        <Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="you@example.com" required className="h-12 rounded-xl" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="address" className="font-bold text-slate-700">Street Address</Label>
                                        <Input id="address" value={formData.address} onChange={handleInputChange} placeholder="Durbarmarg" required className="h-12 rounded-xl" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="city" className="font-bold text-slate-700">City</Label>
                                            <Input id="city" value={formData.city} onChange={handleInputChange} placeholder="Kathmandu" required className="h-12 rounded-xl" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="state" className="font-bold text-slate-700">State / Province</Label>
                                            <Input id="state" value={formData.state} onChange={handleInputChange} placeholder="Bagmati" required className="h-12 rounded-xl" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phoneNumber" className="font-bold text-slate-700">Phone Number</Label>
                                        <Input id="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="98XXXXXXXX" required className="h-12 rounded-xl" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-3xl border-slate-100 shadow-sm overflow-hidden">
                                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                    <CardTitle className="text-lg font-bold">Loyalty Points</CardTitle>
                                    <CardDescription>
                                        Available: {availablePoints} points • 100 points = 10% discount
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-8 space-y-3">
                                    <Label htmlFor="pointsToRedeem" className="font-bold text-slate-700">Points to Redeem</Label>
                                    <Input
                                        id="pointsToRedeem"
                                        type="number"
                                        min={0}
                                        max={maxRedeemablePoints}
                                        step={100}
                                        value={pointsToRedeem}
                                        onChange={(e) => setPointsToRedeem(e.target.value)}
                                        placeholder="0"
                                        className="h-12 rounded-xl"
                                    />
                                    <p className="text-xs text-slate-500 font-medium">
                                        Max usable now: {maxRedeemablePoints} points • Discount: {loyaltyDiscountPercent}%
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="rounded-3xl border-slate-100 shadow-sm overflow-hidden">
                                <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <CreditCard className="w-5 h-5 text-primary" />
                                        <CardTitle className="text-lg font-bold">Payment Method</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-8 space-y-3">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('esewa')}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                                            paymentMethod === 'esewa'
                                                ? 'border-primary bg-primary/5'
                                                : 'border-slate-200 hover:border-slate-300 bg-white'
                                        }`}
                                    >
                                        <div className="bg-white px-3 py-2 rounded-lg shadow-sm">
                                            <img src="/images/esewa-logo.svg" alt="eSewa" className="h-8 w-auto" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="font-bold text-slate-900 text-sm">eSewa Wallet</p>
                                            <p className="text-xs text-slate-500 font-medium">Pay securely with digital wallet</p>
                                        </div>
                                        {paymentMethod === 'esewa' && <CheckCircle2 className="w-6 h-6 text-primary" />}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('cod')}
                                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                                            paymentMethod === 'cod'
                                                ? 'border-primary bg-primary/5'
                                                : 'border-slate-200 hover:border-slate-300 bg-white'
                                        }`}
                                    >
                                        <div className="bg-white p-2 rounded-lg shadow-sm">
                                            <Truck className="h-6 w-6 text-slate-700" />
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="font-bold text-slate-900 text-sm">Cash on Delivery</p>
                                            <p className="text-xs text-slate-500 font-medium">Pay when your order arrives at your doorstep</p>
                                        </div>
                                        {paymentMethod === 'cod' && <CheckCircle2 className="w-6 h-6 text-primary" />}
                                    </button>
                                </CardContent>
                            </Card>

                            <Button type="submit" disabled={isSubmitting} className="w-full h-16 rounded-2xl bg-slate-900 hover:bg-primary text-white font-black text-xl shadow-2xl shadow-slate-900/10 transition-all active:scale-95 group">
                                {isSubmitting ? (
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                                ) : (
                                    <>
                                        {paymentMethod === 'cod' ? 'Place COD Order' : 'Pay with eSewa'} • {formatPrice(payableTotal)}
                                    </>
                                )}
                            </Button>
                        </form>
                    </div>

                    {/* Order Summary Summary */}
                    <div className="lg:pl-8">
                        <h2 className="text-2xl font-black text-slate-900 mb-6">Order Summary</h2>
                        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
                            <div className="max-h-[40vh] overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                                {cart.items.map((item) => (
                                    <div key={item.product._id} className="flex gap-4 items-center">
                                        <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-50 flex-shrink-0">
                                            <img
                                                src={getProductImageSrc(item.product?.images)}
                                                alt={item.product?.name || 'Product'}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.currentTarget.src = "/placeholder-product.jpg"
                                                }}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-slate-900 text-sm truncate">{item.product.name}</h4>
                                            <p className="text-xs text-slate-500 font-medium">Qty: {item.quantity}</p>
                                        </div>
                                        <span className="font-bold text-slate-900 text-sm">{formatPrice((item.price || item.product.price) * item.quantity)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-3 pt-6 border-t border-slate-100">
                                <div className="flex justify-between text-sm font-medium text-slate-500">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(cart.totalPrice)}</span>
                                </div>
                                <div className="flex justify-between text-sm font-medium text-slate-500">
                                    <span>Shipping</span>
                                    <span className="text-green-600">FREE</span>
                                </div>
                                {loyaltyDiscountAmount > 0 && (
                                    <div className="flex justify-between text-sm font-medium text-slate-500">
                                        <span>Loyalty Discount ({loyaltyDiscountPercent}%)</span>
                                        <span className="text-green-600">- {formatPrice(loyaltyDiscountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between pt-4 border-t border-slate-100">
                                    <span className="text-xl font-black text-slate-900">Total</span>
                                    <span className="text-2xl font-black text-primary">{formatPrice(payableTotal)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}