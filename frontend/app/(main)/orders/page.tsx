"use client"

import { useEffect, useState } from "react"
import { orderApi, OrderData, BASE_URL } from "@/lib/api"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Clock, Package, CheckCircle2, Truck, XCircle, ChevronRight, ShoppingBag } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { format } from "date-fns"
import Link from "next/link"

const getOrderItemImage = (imagePath?: string) => {
    if (!imagePath) {
        return "https://images.unsplash.com/photo-1549880338-65ddcdfd017b"
    }

    if (imagePath.startsWith("http") || imagePath.startsWith("data:") || imagePath.startsWith("blob:")) {
        return imagePath
    }

    return `${BASE_URL}${imagePath}`
}

const statusConfig = {
    Pending: { icon: Clock, color: "text-amber-500 bg-amber-50 border-amber-100" },
    Processing: { icon: Package, color: "text-blue-500 bg-blue-50 border-blue-100" },
    Shipped: { icon: Truck, color: "text-indigo-500 bg-indigo-50 border-indigo-100" },
    Delivered: { icon: CheckCircle2, color: "text-green-500 bg-green-50 border-green-100" },
    Cancelled: { icon: XCircle, color: "text-red-500 bg-red-50 border-red-100" },
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<OrderData[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await orderApi.getMyOrders()
                const list = response.data?.data || []
                setOrders(Array.isArray(list) ? list : [])
            } catch (error) {
                console.error("Failed to fetch orders:", error)
                setOrders([])
            } finally {
                setIsLoading(false)
            }
        }
        fetchOrders()
    }, [])

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    if (orders.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-6 px-4">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-12 h-12 text-slate-300" />
                </div>
                <div className="text-center space-y-2">
                    <h2 className="text-3xl font-black text-slate-900">No orders yet</h2>
                    <p className="text-slate-500 font-medium">Your purchase history will appear here</p>
                </div>
                <Link href="/" className="inline-flex items-center gap-2 text-primary font-bold hover:underline">
                    Start Shopping <ChevronRight className="w-4 h-4" />
                </Link>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50/10 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">Order History</h1>
                    <p className="text-slate-500 font-medium pt-1">Manage and track your recent purchases</p>
                </div>

                <div className="space-y-6">
                    {orders.map((order) => {
                        const StatusIcon = statusConfig[order.orderStatus as keyof typeof statusConfig]?.icon || Clock
                        const statusClass = statusConfig[order.orderStatus as keyof typeof statusConfig]?.color || statusConfig.Pending.color

                        return (
                            <Card key={order._id} className="rounded-3xl border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                                <CardContent className="p-0">
                                    <div className="bg-slate-50/50 p-6 flex flex-wrap items-center justify-between gap-6 border-b border-slate-100">
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Order ID</p>
                                            <p className="text-sm font-bold text-slate-900 font-mono">#{order?._id?.slice(-8).toUpperCase() || "ORDER"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Placed On</p>
                                            <p className="text-sm font-bold text-slate-900">{order?.createdAt ? format(new Date(order.createdAt), "MMM d, yyyy") : "N/A"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Amount</p>
                                            <p className="text-sm font-black text-primary">{formatPrice(order.totalAmount)}</p>
                                        </div>
                                        <Badge variant="outline" className={`px-4 py-1.5 rounded-full font-bold flex items-center gap-2 ${statusClass}`}>
                                            <StatusIcon className="w-3.5 h-3.5" />
                                            {order.orderStatus}
                                        </Badge>
                                    </div>

                                    <div className="p-6">
                                        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                                            {(order.items || []).map((item, idx) => (
                                                <div key={idx} className="flex-shrink-0 flex items-center gap-4 bg-slate-50/30 p-3 rounded-2xl border border-slate-50 group-hover:bg-white group-hover:shadow-sm transition-all">
                                                    <div className="w-16 h-20 rounded-xl overflow-hidden shadow-sm">
                                                        <img src={getOrderItemImage(item.product?.images?.[0])} alt={item.product?.name || "Product image"} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div className="pr-4">
                                                        <p className="text-sm font-bold text-slate-800 line-clamp-1">{item.product?.name || 'Product Details'}</p>
                                                        <p className="text-xs text-slate-400 font-medium">Qty: {item.quantity} • {formatPrice(item.price)}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                                            <p className="text-sm text-slate-500 font-medium">
                                                Shipping to: <span className="text-slate-900 font-bold">{order.shippingAddress?.city || "N/A"}, {order.shippingAddress?.state || "N/A"}</span>
                                            </p>
                                            <p className="text-sm text-slate-500 font-medium">
                                                Contact: <span className="text-slate-900 font-bold">{order.shippingAddress?.phoneNumber || "N/A"}{order.shippingAddress?.email ? `, ${order.shippingAddress.email}` : ''}</span>
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
