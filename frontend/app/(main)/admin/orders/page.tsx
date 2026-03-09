"use client"

import { useEffect, useState } from "react"
import { adminAPI, OrderData, BASE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ClipboardList, Search, Eye, User } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "sonner"
import { formatPrice } from "@/lib/utils"
import { format } from "date-fns"

const statusConfig = {
    Pending: { color: "bg-amber-100 text-amber-700 hover:bg-amber-200" },
    Processing: { color: "bg-blue-100 text-blue-700 hover:bg-blue-200" },
    Shipped: { color: "bg-indigo-100 text-indigo-700 hover:bg-indigo-200" },
    Delivered: { color: "bg-green-100 text-green-700 hover:bg-green-200" },
    Cancelled: { color: "bg-red-100 text-red-700 hover:bg-red-200" },
}

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<OrderData[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null)

    useEffect(() => {
        fetchOrders()
    }, [])

    const totalRevenue = Array.isArray(orders) ? orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) : 0;

    const fetchOrders = async () => {
        setIsLoading(true)
        try {
            const response = await adminAPI.orders.getAll()
            // backend returns { success, data: [...] }
            const list = response.data?.data || []
            setOrders(Array.isArray(list) ? list : [])
        } catch (error) {
            console.error("Failed to fetch orders:", error)
            setOrders([])
        } finally {
            setIsLoading(false)
        }
    }

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            await adminAPI.orders.updateStatus(id, newStatus)
            toast.success("Order status updated")
            fetchOrders()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || error.message || "Failed to update status")
        }
    }

    const getImageUrl = (image?: string) => {
        if (!image) return ""
        if (image.startsWith("http://") || image.startsWith("https://")) return image
        return `${BASE_URL}${image.startsWith("/") ? "" : "/"}${image}`
    }

    return (
        <div className="p-8 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Order Management</h1>
                    <p className="text-slate-500 font-medium">Track and fulfill customer purchases across your store</p>
                </div>
                <div className="mt-4 sm:mt-0">
                    <span className="text-lg font-bold">Total Revenue: {formatPrice(totalRevenue)}</span>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <div className="p-6 border-b border-slate-50">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input placeholder="Search orders by ID or customer..." className="pl-10 h-11 rounded-xl bg-slate-50/50 border-slate-100" />
                    </div>
                </div>

                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="border-slate-100">
                            <TableHead className="font-bold text-slate-900 py-6 pl-8">Order info</TableHead>
                            <TableHead className="font-bold text-slate-900">Customer</TableHead>
                            <TableHead className="font-bold text-slate-900">Items</TableHead>
                            <TableHead className="font-bold text-slate-900">Amount</TableHead>
                            <TableHead className="font-bold text-slate-900">Status</TableHead>
                            <TableHead className="font-bold text-slate-900 text-right pr-8">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-64 text-center">
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                                </TableCell>
                            </TableRow>
                        ) : orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-64 text-center text-slate-400 font-medium text-lg">
                                    No orders found yet.
                                </TableCell>
                            </TableRow>
                        ) : (
                            orders.map((order) => (
                                <TableRow key={order._id} className="border-slate-50 hover:bg-slate-50/40 transition-colors">
                                    <TableCell className="pl-8">
                                        <div className="flex items-center gap-4 py-2">
                                            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                                                <ClipboardList className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 font-mono text-sm leading-tight">#{order._id.slice(-8).toUpperCase()}</p>
                                                <p className="text-xs text-slate-400 font-medium">{format(new Date(order.createdAt), "MMM d, HH:mm")}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                <User className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">{(order.user as any)?.name || "Guest"}</p>
                                                <p className="text-xs text-slate-400">{(order.user as any)?.email}</p>
                                            <p className="text-xs text-slate-400">Phone: {order.shippingAddress?.phoneNumber}</p>
                                            {order.shippingAddress?.email && (
                                                <p className="text-xs text-slate-400">Ship email: {order.shippingAddress.email}</p>
                                            )}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1 max-w-[260px]">
                                            {(order.items || []).slice(0, 3).map((item: any, index: number) => (
                                                <p key={`${order._id}-item-${index}`} className="text-xs text-slate-700 font-medium truncate">
                                                    {(item?.product?.name || 'Product')} × {item?.quantity || 0}
                                                </p>
                                            ))}
                                            {(order.items?.length || 0) > 3 && (
                                                <p className="text-xs text-slate-400 font-medium">+{(order.items?.length || 0) - 3} more item(s)</p>
                                            )}
                                            <p className="text-[11px] text-slate-400">
                                                {order.paymentMethod?.toUpperCase()} • {order.paymentStatus}
                                            </p>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-black text-slate-900">
                                        {formatPrice(order.totalAmount)}
                                    </TableCell>
                                    <TableCell>
                                        <Select
                                            defaultValue={order.orderStatus}
                                            onValueChange={(val) => handleStatusUpdate(order._id, val)}
                                        >
                                            <SelectTrigger className={`h-9 w-[130px] rounded-full border-none font-bold text-xs ${statusConfig[order.orderStatus as keyof typeof statusConfig]?.color}`}>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                                {Object.keys(statusConfig).map(status => (
                                                    <SelectItem key={status} value={status} className="font-bold text-xs">{status}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right pr-8">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-slate-400 hover:text-primary hover:bg-primary/5 rounded-xl"
                                            onClick={() => setSelectedOrder(order)}
                                        >
                                            <Eye className="w-5 h-5" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            Order #{selectedOrder?._id?.slice(-8).toUpperCase() || 'DETAILS'}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedOrder?.createdAt ? format(new Date(selectedOrder.createdAt), "PPP p") : 'Order details'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-sm">
                            <p className="font-semibold text-slate-700">Items Ordered</p>
                            <p className="font-medium text-slate-600">{selectedOrder?.items?.length || 0} item(s)</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <p><span className="font-semibold">Customer:</span> {(selectedOrder?.user as any)?.name || 'N/A'}</p>
                            <p><span className="font-semibold">Email:</span> {(selectedOrder?.user as any)?.email || selectedOrder?.shippingAddress?.email || 'N/A'}</p>
                            <p><span className="font-semibold">Phone:</span> {selectedOrder?.shippingAddress?.phoneNumber || 'N/A'}</p>
                            <p><span className="font-semibold">Payment:</span> {selectedOrder?.paymentMethod?.toUpperCase() || 'N/A'} ({selectedOrder?.paymentStatus || 'N/A'})</p>
                            <p className="col-span-2"><span className="font-semibold">Shipping:</span> {selectedOrder?.shippingAddress?.address || 'N/A'}, {selectedOrder?.shippingAddress?.city || 'N/A'}, {selectedOrder?.shippingAddress?.state || 'N/A'}</p>
                        </div>

                        <div className="border rounded-xl p-3 space-y-2 max-h-60 overflow-y-auto">
                            {(selectedOrder?.items || []).length === 0 ? (
                                <p className="text-sm text-slate-500">No items available for this order.</p>
                            ) : (
                                (selectedOrder?.items || []).map((item: any, index: number) => {
                                    const quantity = item?.quantity || 0
                                    const unitPrice = item?.price || 0
                                    const lineTotal = unitPrice * quantity
                                    const imageUrl = getImageUrl(item?.product?.images?.[0])
                                    return (
                                        <div key={`selected-item-${index}`} className="flex items-center justify-between text-sm gap-3">
                                            <div className="min-w-0 flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                                    {imageUrl ? (
                                                        <img src={imageUrl} alt={item?.product?.name || 'Product'} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full bg-slate-100" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-medium truncate pr-2">{item?.product?.name || 'Product'}</p>
                                                    <p className="text-xs text-slate-500">Qty {quantity} × {formatPrice(unitPrice)}</p>
                                                </div>
                                            </div>
                                            <span className="text-slate-700 font-semibold whitespace-nowrap">{formatPrice(lineTotal)}</span>
                                        </div>
                                    )
                                })
                            )}
                        </div>

                        <div className="text-right font-bold text-lg">
                            Total: {formatPrice(selectedOrder?.totalAmount || 0)}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
