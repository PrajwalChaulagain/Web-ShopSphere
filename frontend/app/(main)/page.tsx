"use client"

import { useAuth } from "@/contexts/auth-context"
import { ProductCard } from "@/components/home/product-card"
import { HeroSection } from "@/components/home/hero-section"
import { productAPI } from "@/lib/api"
import { useEffect, useState } from "react"

interface Product {
  _id: string
  name: string
  description: string
  price: number
  stock: number
  images: string[]
  category: {
    _id: string
    name: string
    slug: string
  }
  isFeatured?: boolean
}

export default function HomePage() {
  const { user } = useAuth()
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFeaturedProducts()
  }, [])

  const loadFeaturedProducts = async () => {
    setLoading(true)
    try {
      const response = await productAPI.getAll({ limit: 6 })
      if (response.data.success && response.data.data) {
        setFeaturedProducts(response.data.data)
      }
    } catch (error) {
      console.error("Failed to fetch featured products:", error)
      setFeaturedProducts([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <HeroSection />

      {/* Featured Statistics / Trust Badges */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <ShoppingBag className="w-6 h-6 text-primary" />
              </div>
              <h4 className="font-bold text-slate-900">Secure Payment</h4>
              <p className="text-xs text-slate-500">Fast eSewa integration</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-blue-100 rounded-2xl">
                <span className="text-blue-600 font-bold">7d</span>
              </div>
              <h4 className="font-bold text-slate-900">Easy Returns</h4>
              <p className="text-xs text-slate-500">7-day return policy</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-green-100 rounded-2xl">
                <span className="text-green-600 font-bold">24h</span>
              </div>
              <h4 className="font-bold text-slate-900">Fast Delivery</h4>
              <p className="text-xs text-slate-500">Inside Valley delivery</p>
            </div>
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-purple-100 rounded-2xl">
                <Star className="w-6 h-6 text-purple-600 fill-purple-600" />
              </div>
              <h4 className="font-bold text-slate-900">Premium Quality</h4>
              <p className="text-xs text-slate-500">Handpicked collections</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
                Our Curated Picks
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900">
                {user ? `Trending for you, ${user.name.split(' ')[0]}` : "Featured Collections"}
              </h2>
              <p className="text-lg text-slate-500 max-w-2xl">
                Explore the latest arrivals and most popular styles handpicked by our fashion experts.
              </p>
            </div>
            <div className="flex gap-2">
              <a href="/products" className="px-6 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                View All
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="w-full h-64 bg-slate-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-slate-200 rounded mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                  </div>
                ))}
              </>
            ) : featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-500">No products available yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

import { ShoppingBag, Star } from "lucide-react"
