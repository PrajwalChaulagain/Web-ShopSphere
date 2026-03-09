"use client"

import { Suspense, useEffect, useState } from "react"
import { productAPI, categoryAPI } from "@/lib/api"
import { ProductCard } from "@/components/home/product-card"
import { useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Search, SlidersHorizontal, Package } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"

interface Product {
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
    gender?: string
    isFeatured?: boolean
}

interface Category {
    _id: string
    name: string
    slug: string
}

export default function ProductsPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        }>
            <ProductsContent />
        </Suspense>
    )
}

function ProductsContent() {
    const searchParams = useSearchParams()
    const categoryFromUrl = searchParams.get('category')
    const genderFromUrl = searchParams.get('gender')

    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || "all")
    const [selectedGender, setSelectedGender] = useState(genderFromUrl || "all")
    const [sortBy, setSortBy] = useState("newest")

    useEffect(() => {
        loadProducts()
        loadCategories()
    }, [])

    // Re-fetch products when window regains focus (user returns from admin)
    useEffect(() => {
        const handleFocus = () => {
            loadProducts()
        }
        window.addEventListener('focus', handleFocus)
        return () => window.removeEventListener('focus', handleFocus)
    }, [])

    useEffect(() => {
        setSelectedCategory(categoryFromUrl || "all")
        setSelectedGender(genderFromUrl || "all")
    }, [categoryFromUrl, genderFromUrl])

    const loadProducts = async () => {
        setLoading(true)
        try {
            // Add timestamp to bypass any caching
            const response = await productAPI.getAll({ _t: Date.now() })
            console.log("[loadProducts] API response:", { success: response.data.success, count: response.data.data?.length })
            if (response.data.success) {
                setProducts(response.data.data)
            }
        } catch (error) {
            console.error("Failed to load products:", error)
        } finally {
            setLoading(false)
        }
    }

    const loadCategories = async () => {
        try {
            const response = await categoryAPI.getAll()
            if (response.data.success) {
                setCategories(response.data.data)
            }
        } catch (error) {
            console.error("Failed to load categories:", error)
        }
    }

    // Filter and sort products
    const filteredAndSortedProducts = products
        .filter((product) => {
            const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                product.description.toLowerCase().includes(searchQuery.toLowerCase())
            const matchesCategory = selectedCategory === "all" || product.category?._id === selectedCategory
            const matchesGender = selectedGender === "all" || product.gender === selectedGender
            return matchesSearch && matchesCategory && matchesGender
        })
        .sort((a, b) => {
            switch (sortBy) {
                case "price-low":
                    return a.price - b.price
                case "price-high":
                    return b.price - a.price
                case "name":
                    return a.name.localeCompare(b.name)
                default:
                    return 0 // newest (default order from API)
            }
        })

    const FilterContent = () => (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label>Search Products</Label>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <Label>Category</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((cat) => (
                            <SelectItem key={cat._id} value={cat._id}>
                                {cat.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label>Gender / Audience</Label>
                <Select value={selectedGender} onValueChange={setSelectedGender}>
                    <SelectTrigger>
                        <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="men">Men</SelectItem>
                        <SelectItem value="women">Women</SelectItem>
                        <SelectItem value="kids">Kids</SelectItem>
                        <SelectItem value="unisex">Unisex</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label>Sort By</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Newest First</SelectItem>
                        <SelectItem value="price-low">Price: Low to High</SelectItem>
                        <SelectItem value="price-high">Price: High to Low</SelectItem>
                        <SelectItem value="name">Name: A to Z</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-background">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b">
                <div className="container mx-auto px-4 py-12">
                    <div className="max-w-3xl">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
                            Our Products
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Discover amazing products curated just for you. Quality guaranteed, happiness delivered.
                        </p>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="flex gap-8">
                    {/* Desktop Sidebar */}
                    <aside className="hidden lg:block w-64 shrink-0">
                        <Card className="sticky top-20">
                            <CardContent className="p-6">
                                <FilterContent />
                            </CardContent>
                        </Card>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1">
                        {/* Mobile Filter Button & Results Count */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-2xl font-bold">
                                    {selectedGender !== "all"
                                        ? `${selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)}`
                                        : selectedCategory !== "all" && categories.find(c => c._id === selectedCategory)?.name || "All Products"}
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {filteredAndSortedProducts.length} {filteredAndSortedProducts.length === 1 ? "product" : "products"} found
                                </p>
                            </div>

                            {/* Mobile Filter Button */}
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="outline" size="sm" className="lg:hidden">
                                        <SlidersHorizontal className="h-4 w-4 mr-2" />
                                        Filters
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left">
                                    <SheetHeader>
                                        <SheetTitle>Filters</SheetTitle>
                                        <SheetDescription>
                                            Filter and sort products
                                        </SheetDescription>
                                    </SheetHeader>
                                    <div className="mt-6">
                                        <FilterContent />
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>

                        {/* Products Grid */}
                        {loading ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <Card key={i} className="overflow-hidden">
                                        <Skeleton className="aspect-square w-full" />
                                        <div className="p-4 space-y-3">
                                            <Skeleton className="h-4 w-3/4" />
                                            <Skeleton className="h-4 w-full" />
                                            <Skeleton className="h-8 w-20" />
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : filteredAndSortedProducts.length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-16">
                                    <Package className="h-16 w-16 text-muted-foreground mb-4" />
                                    <h3 className="text-xl font-semibold mb-2">No products found</h3>
                                    <p className="text-muted-foreground text-center max-w-md mb-6">
                                        {searchQuery || selectedCategory !== "all" || selectedGender !== "all"
                                            ? "Try adjusting your filters or search query"
                                            : "Check back later for new products"}
                                    </p>
                                    {(searchQuery || selectedCategory !== "all" || selectedGender !== "all") && (
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setSearchQuery("")
                                                setSelectedCategory("all")
                                                setSelectedGender("all")
                                            }}
                                        >
                                            Clear Filters
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredAndSortedProducts.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
