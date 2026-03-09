"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { paymentAPI, userAPI } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { CheckCircle2, Loader2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { toast } from "sonner"

function EsewaSuccessContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const { setUser } = useAuth()
    const { clearCart } = useCart()
    const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying')
    const [orderId, setOrderId] = useState<string>('')
    const [pointsEarned, setPointsEarned] = useState<number>(0)
    const [currentBalance, setCurrentBalance] = useState<number | null>(null)

    useEffect(() => {
        const verifyPayment = async () => {
            const data = searchParams.get('data')

            if (!data) {
                setStatus('failed')
                toast.error("Missing payment data")
                return
            }

            try {
                const response = await paymentAPI.verifyEsewa(data)
                if (response.data?.success) {
                    sessionStorage.removeItem('pendingEsewaOrderId')
                    setPointsEarned(response.data?.data?.loyalty?.pointsEarned || 0)
                    setCurrentBalance(response.data?.data?.loyalty?.currentBalance ?? null)

                    try {
                        const profileRes = await userAPI.getProfile()
                        const latestUser = profileRes.data?.user || profileRes.data
                        if (latestUser) {
                            setUser(latestUser)
                        }
                    } catch {
                    }

                    setStatus('success')
                    setOrderId(response.data.data?.orderId || '')
                    clearCart()
                    toast.success("Payment successful! 🎉")
                } else {
                    setStatus('failed')
                    toast.error("Payment verification failed")
                }
            } catch (error: any) {
                console.error('Payment verification error:', error)
                setStatus('failed')
                toast.error(error.response?.data?.message || "Payment verification failed")
            }
        }

        verifyPayment()
    }, [searchParams, clearCart, setUser])

    if (status === 'verifying') {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-6 px-4 text-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
                    <div className="relative bg-white p-6 rounded-full shadow-2xl border border-primary/20">
                        <Loader2 className="w-20 h-20 text-primary animate-spin" />
                    </div>
                </div>
                <div className="space-y-3 max-w-md">
                    <h1 className="text-3xl font-black text-slate-900">Verifying Payment...</h1>
                    <p className="text-slate-500 font-medium">Please wait while we confirm your eSewa payment</p>
                </div>
            </div>
        )
    }

    if (status === 'failed') {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-8 px-4 text-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-red-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                    <div className="relative bg-white p-6 rounded-full shadow-2xl border border-red-200">
                        <XCircle className="w-24 h-24 text-red-500" />
                    </div>
                </div>
                <div className="space-y-4 max-w-md">
                    <h1 className="text-4xl font-black text-slate-900">Verification Failed</h1>
                    <p className="text-lg text-slate-600 font-medium leading-relaxed">
                        We couldn't verify your eSewa payment. If you were charged, please contact support.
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
        <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-8 px-4 text-center">
            <div className="relative">
                <div className="absolute inset-0 bg-green-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <div className="relative bg-white p-6 rounded-full shadow-2xl border border-green-200">
                    <CheckCircle2 className="w-24 h-24 text-green-500" />
                </div>
            </div>
            <div className="space-y-4 max-w-md">
                <h1 className="text-4xl font-black text-slate-900">Payment Successful! 🎉</h1>
                <p className="text-lg text-slate-600 font-medium leading-relaxed">
                    Your eSewa payment has been confirmed and your order is being processed. A confirmation email has been sent to you.
                </p>
                {pointsEarned > 0 && (
                    <p className="text-sm text-green-600 font-bold">
                        You earned +{pointsEarned} loyalty points
                        {currentBalance !== null ? ` • Balance: ${currentBalance} pts` : ''}
                    </p>
                )}
                {orderId && (
                    <p className="text-sm text-slate-500 font-mono">
                        Order ID: #{orderId.slice(-8).toUpperCase()}
                    </p>
                )}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <Button asChild className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg">
                    <Link href="/orders">View Orders</Link>
                </Button>
                <Button asChild variant="ghost" className="flex-1 h-14 rounded-2xl text-slate-500 font-bold hover:text-slate-900">
                    <Link href="/">Continue Shopping</Link>
                </Button>
            </div>
        </div>
    )
}

export default function EsewaSuccessPage() {
    return (
        <Suspense fallback={
            <div className="min-h-[80vh] flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
            </div>
        }>
            <EsewaSuccessContent />
        </Suspense>
    )
}
