"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, AlertCircle } from "lucide-react"
import { adminAPI, productAPI, orderAPI, categoryAPI } from "@/lib/api"
import { formatPrice } from "@/lib/utils"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"

interface DashboardStats {
    totalUsers: number
    totalProducts: number
    totalOrders: number
    totalRevenue: number
    pendingOrders: number
    lowStockCount: number
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [seeding, setSeeding] = useState(false)

    useEffect(() => {
        loadStats()
    }, [])

    const seedDefaultCategories = async () => {
        setSeeding(true)
        try {
            const response = await fetch('/api/admin/categories/seed/defaults', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('shopSphere_token') || localStorage.getItem('token')}`
                }
            })
            if (response.ok) {
                toast.success('Default categories created successfully!')
            } else {
                toast.error('Failed to create categories')
            }
        } catch (error: any) {
            toast.error(error.message || 'Failed to seed categories')
        } finally {
            setSeeding(false)
        }
    }

    const loadStats = async () => {
        setLoading(true)
        try {
            // Fetch all stats in parallel
            const [usersRes, productsRes, ordersRes] = await Promise.all([
                adminAPI.users.getAll(),
                adminAPI.products.getAll(),
                adminAPI.orders.getAll(),
            ])

            const users = usersRes.data.data || []
            const products = productsRes.data.data || []
            const orders = ordersRes.data.data || []

            // Calculate stats
            const totalRevenue = orders.reduce((sum: number, order: any) =>
                sum + (order.totalAmount || 0), 0
            )
            
            // optionally format here if needed later
            const pendingOrders = orders.filter((o: any) => o.orderStatus === 'pending').length
            const lowStockCount = products.filter((p: any) => p.stock < 10).length

            setStats({
                totalUsers: users.length,
                totalProducts: products.length,
                totalOrders: orders.length,
                totalRevenue,
                pendingOrders,
                lowStockCount,
            })
        } catch (error: any) {
            toast.error("Failed to load dashboard stats")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const statCards = [
        {
            title: "Total Revenue",
            value: stats ? formatPrice(stats.totalRevenue) : formatPrice(0),
            description: "Total sales revenue",
            icon: DollarSign,
            iconColor: "text-green-600",
            bgColor: "bg-green-50 dark:bg-green-950/20",
        },
        {
            title: "Total Orders",
            value: stats?.totalOrders || 0,
            description: `${stats?.pendingOrders || 0} pending orders`,
            icon: ShoppingCart,
            iconColor: "text-blue-600",
            bgColor: "bg-blue-50 dark:bg-blue-950/20",
        },
        {
            title: "Total Products",
            value: stats?.totalProducts || 0,
            description: `${stats?.lowStockCount || 0} products low in stock`,
            icon: Package,
            iconColor: "text-purple-600",
            bgColor: "bg-purple-50 dark:bg-purple-950/20",
        },
        {
            title: "Total Users",
            value: stats?.totalUsers || 0,
            description: "Registered users",
            icon: Users,
            iconColor: "text-orange-600",
            bgColor: "bg-orange-50 dark:bg-orange-950/20",
        },
    ]

    return (
        <div className="space-y-8" suppressHydrationWarning>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-2">
                        Overview of your store's performance
                    </p>
                </div>
                <Button onClick={seedDefaultCategories} disabled={seeding} variant="outline">
                    {seeding ? 'Seeding...' : 'Seed Categories'}
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {loading ? (
                    // Loading skeletons
                    Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-10 rounded-lg" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-20 mb-2" />
                                <Skeleton className="h-3 w-32" />
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    statCards.map((stat, index) => {
                        const Icon = stat.icon
                        return (
                            <Card key={index} className="hover:shadow-lg transition-all duration-300">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {stat.title}
                                    </CardTitle>
                                    <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
                                        <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stat.value}</div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {stat.description}
                                    </p>
                                    <div className="flex items-center mt-3 text-xs text-green-600">
                                        <TrendingUp className="h-3 w-3 mr-1" />
                                        <span>Active</span>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })
                )}
            </div>

            {/* Alerts */}
            {stats && (stats.lowStockCount > 0 || stats.pendingOrders > 0) && (
                <div className="space-y-3">
                    <h2 className="text-lg font-semibold">Alerts & Notifications</h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        {stats.lowStockCount > 0 && (
                            <Card className="border-orange-200 dark:border-orange-900">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 rounded-lg bg-orange-100 dark:bg-orange-950">
                                            <AlertCircle className="h-4 w-4 text-orange-600" />
                                        </div>
                                        <CardTitle className="text-base">Low Stock Alert</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        {stats.lowStockCount} products are running low on stock.
                                        <a href="/admin/products?filter=low-stock" className="text-primary hover:underline ml-1">
                                            View products
                                        </a>
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {stats.pendingOrders > 0 && (
                            <Card className="border-blue-200 dark:border-blue-900">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950">
                                            <ShoppingCart className="h-4 w-4 text-blue-600" />
                                        </div>
                                        <CardTitle className="text-base">Pending Orders</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">
                                        {stats.pendingOrders} orders are awaiting processing.
                                        <a href="/admin/orders?status=pending" className="text-primary hover:underline ml-1">
                                            Process now
                                        </a>
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary" onClick={() => window.location.href = '/admin/products/add'}>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-lg bg-primary/10">
                                    <Package className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Add Product</CardTitle>
                                    <CardDescription className="text-xs">Create new product</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary" onClick={() => window.location.href = '/admin/categories'}>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-950">
                                    <Package className="h-5 w-5 text-purple-600" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">Manage Categories</CardTitle>
                                    <CardDescription className="text-xs">Organize products</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary" onClick={() => window.location.href = '/admin/orders'}>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-950">
                                    <ShoppingCart className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">View Orders</CardTitle>
                                    <CardDescription className="text-xs">Process orders</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <Card className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:border-primary" onClick={() => window.location.href = '/admin/users'}>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-950">
                                    <Users className="h-5 w-5 text-orange-600" />
                                </div>
                                <div>
                                    <CardTitle className="text-base">User Management</CardTitle>
                                    <CardDescription className="text-xs">Manage users</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        </div>
    )
}
