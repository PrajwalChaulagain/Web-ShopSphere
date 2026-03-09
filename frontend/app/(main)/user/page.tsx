"use client"

import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { orderApi, userApi, OrderData, BASE_URL } from "@/lib/api"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShoppingBag, Package, ChevronRight, Clock, Star } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatPrice } from "@/lib/utils"
import Link from "next/link"

export default function UserDashboard() {
    const { user, setUser, isLoading: isAuthLoading } = useAuth()
    const { totalItems } = useCart()
    const router = useRouter()
    const [recentOrders, setRecentOrders] = useState<OrderData[]>([])
    const [totalOrders, setTotalOrders] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (isMounted && !isAuthLoading && !user) {
            router.push('/login')
            return
        }

        if (isMounted && user) {
            const fetchOrders = async () => {
                try {
                    const profileResponse = await userApi.getProfile()
                    const latestUser = profileResponse.data?.user || profileResponse.data
                    if (latestUser) {
                        setUser(latestUser)
                    }

                    const response = await orderApi.getMyOrders()
                    const list = response.data?.data || []
                    const safeOrders = Array.isArray(list) ? list : []
                    setTotalOrders(safeOrders.length)
                    setRecentOrders(safeOrders.slice(0, 3))
                } catch (error) {
                    console.error("Failed to fetch orders:", error)
                    setTotalOrders(0)
                    setRecentOrders([])
                } finally {
                    setIsLoading(false)
                }
            }
            fetchOrders()
        }
    }, [isMounted, isAuthLoading, user, setUser, router])

    if (!isMounted || isAuthLoading || !user) return null

    return (
        <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8" suppressHydrationWarning>
            <div className="max-w-7xl mx-auto space-y-10" suppressHydrationWarning>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Welcome back, {user.name.split(' ')[0]}!</h1>
                        <p className="text-slate-500 font-medium">Here's what's happening with your account today.</p>
                    </div>
                    <Button asChild className="rounded-2xl h-12 px-6 bg-slate-900 hover:bg-primary font-bold shadow-lg shadow-slate-900/10">
                        <Link href="/profile">Edit Profile</Link>
                    </Button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="rounded-3xl border-slate-100 shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                <ShoppingBag className="w-7 h-7" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">In Your Bag</p>
                                <p className="text-2xl font-black text-slate-900">{totalItems} Items</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="rounded-3xl border-slate-100 shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                                <Package className="w-7 h-7" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Orders</p>
                                <p className="text-2xl font-black text-slate-900">{totalOrders}</p>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="rounded-3xl border-slate-100 shadow-sm bg-white overflow-hidden group hover:shadow-md transition-all">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                                <Star className="w-7 h-7 fill-amber-600" />
                            </div>
                            <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Loyalty Points</p>
                                <p className="text-2xl font-black text-slate-900">{user.loyaltyPoints || 0} pts</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* Recent Orders */}
                    <Card className="lg:col-span-2 rounded-3xl border-slate-100 shadow-sm overflow-hidden">
                        <CardHeader className="p-8 flex flex-row items-center justify-between border-b border-slate-50">
                            <CardTitle className="text-xl font-black">Recent Orders</CardTitle>
                            <Button variant="ghost" asChild className="text-primary font-bold hover:bg-primary/5 rounded-xl">
                                <Link href="/orders">View All <ChevronRight className="w-4 h-4 ml-1" /></Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            {isLoading ? (
                                <div className="p-12 text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                                </div>
                            ) : recentOrders.length === 0 ? (
                                <div className="p-12 text-center space-y-4">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                                        <Package className="w-8 h-8 text-slate-200" />
                                    </div>
                                    <p className="text-slate-400 font-medium">You haven't placed any orders yet.</p>
                                    <Button asChild size="sm" variant="outline" className="rounded-xl font-bold">
                                        <Link href="/">Start Shopping</Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-50">
                                    {recentOrders.map((order) => (
                                        <div key={order._id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-white rounded-xl border border-slate-100 flex items-center justify-center text-slate-400">
                                                    <Clock className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 font-mono">#{order?._id?.slice(-8).toUpperCase() || 'ORDER'}</p>
                                                    <p className="text-xs text-slate-400 font-medium">{new Date(order.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="text-right flex items-center gap-6">
                                                <div className="hidden sm:block">
                                                    <p className="text-sm font-black text-slate-900">{formatPrice(order.totalAmount)}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{order.items.length} Items</p>
                                                </div>
                                                <Badge className="bg-blue-50 text-blue-600 font-black border-blue-100">
                                                    {order.orderStatus.toUpperCase()}
                                                </Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Account Summary */}
                    <Card className="lg:col-span-1 rounded-3xl border-slate-100 shadow-sm overflow-hidden h-fit">
                        <CardHeader className="p-8 border-b border-slate-50">
                            <CardTitle className="text-xl font-black">Account Details</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="flex items-center gap-4">
                                <Avatar className="w-12 h-12 rounded-xl">
                                    <AvatarImage src={user.profilePicture ? (user.profilePicture.startsWith('http') ? user.profilePicture : `${BASE_URL}${user.profilePicture}`) : undefined} />
                                    <AvatarFallback className="bg-slate-900 text-white font-bold">{user.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-slate-900 truncate">{user.name}</p>
                                    <p className="text-xs text-slate-400 font-medium truncate">{user.email}</p>
                                </div>
                            </div>

                            <div className="space-y-3 pt-4">
                                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                                    <span>MEMBER SINCE</span>
                                    <span className="text-slate-900 font-black">JAN 2024</span>
                                </div>
                                <div className="flex justify-between items-center text-xs font-bold text-slate-400">
                                    <span>LOYALTY STATUS</span>
                                    <span className="text-primary font-black uppercase">Silver Tier</span>
                                </div>
                            </div>

                            <div className="pt-6">
                                <Button asChild variant="outline" className="w-full rounded-xl border-slate-100 font-bold text-slate-600 hover:bg-slate-50 transition-all">
                                    <Link href="/profile">Manage Settings</Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
