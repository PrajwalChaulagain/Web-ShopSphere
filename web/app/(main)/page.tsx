"use client"

import { useAuth } from "@/contexts/auth-context"
import { ProductCard } from "@/components/home/product-card"
import { HeroSection } from "@/components/home/hero-section"

const FEATURED_PRODUCTS = [
  {
    id: "1",
    name: "Premium Cotton Kurta",
    price: 2499,
    image: "/premium-cotton-kurta-nepal-traditional-clothing.jpg",
    category: "Men",
    rating: 4.5,
  },
  {
    id: "2",
    name: "Designer Saree Collection",
    price: 3999,
    image: "/designer-saree-nepal-traditional-women-clothing.jpg",
    category: "Women",
    rating: 4.8,
  },
  {
    id: "3",
    name: "Kids Ethnic Wear",
    price: 1499,
    image: "/kids-ethnic-wear-nepal-children-clothing.jpg",
    category: "Kids",
    rating: 4.6,
  },
  {
    id: "4",
    name: "Modern Dhoti",
    price: 1999,
    image: "/modern-dhoti-traditional-wear-nepal.jpg",
    category: "Men",
    rating: 4.4,
  },
  {
    id: "5",
    name: "Pashmina Shawl",
    price: 4999,
    image: "/pashmina-shawl-nepal-luxury-clothing.jpg",
    category: "Women",
    rating: 4.9,
  },
  {
    id: "6",
    name: "Traditional Cholo",
    price: 2299,
    image: "/traditional-cholo-blouse-women-nepal-fashion.jpg",
    category: "Women",
    rating: 4.7,
  },
]

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-background">
      <HeroSection />

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user?.fullName}!</h2>
            <p className="text-muted-foreground">Explore our latest collection of premium clothing</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
