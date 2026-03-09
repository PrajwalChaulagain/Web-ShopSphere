"use client"

import { useEffect } from "react"
import { XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { paymentAPI } from "@/lib/api"
import { toast } from "sonner"
import Link from "next/link"

export default function EsewaFailurePage() {
    useEffect(() => {
        const rollbackCancelledOrder = async () => {
            const orderId = sessionStorage.getItem('pendingEsewaOrderId')
            if (!orderId) return

            try {
                await paymentAPI.cancelEsewa(orderId)
                toast.info("Payment was cancelled. Your order has been removed and cart restored.")
            } catch {
                toast.error("Payment was cancelled, but rollback failed. Please contact support.")
            } finally {
                sessionStorage.removeItem('pendingEsewaOrderId')
            }
        }

        rollbackCancelledOrder()
    }, [])

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-8 px-4 text-center">
            <div className="relative">
                <div className="absolute inset-0 bg-red-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                <div className="relative bg-white p-6 rounded-full shadow-2xl border border-red-200">
                    <XCircle className="w-24 h-24 text-red-500" />
                </div>
            </div>
            <div className="space-y-4 max-w-md">
                <h1 className="text-4xl font-black text-slate-900">Payment Failed</h1>
                <p className="text-lg text-slate-600 font-medium leading-relaxed">
                    Your eSewa payment was cancelled or failed. This order has been rolled back and your cart is restored.
                </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
                <Button asChild className="flex-1 h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg">
                    <Link href="/checkout">Try Again</Link>
                </Button>
                <Button asChild variant="ghost" className="flex-1 h-14 rounded-2xl text-slate-500 font-bold hover:text-slate-900">
                    <Link href="/cart">Back to Cart</Link>
                </Button>
            </div>
        </div>
    )
}
