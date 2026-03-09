"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/footer"

import { CartProvider } from "@/contexts/cart-context"

export default function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [hasChecked, setHasChecked] = useState(false)

  useEffect(() => {
    // Skip checking on login/auth pages
    if (pathname?.includes('/login') || pathname?.includes('/register')) {
      return
    }

    // Only check once loading is complete
    if (!isLoading && !hasChecked) {
      setHasChecked(true)

      // If not authenticated, redirect to login
      if (!user || !isAuthenticated) {
        console.log('🔄 Not authenticated, redirecting to login')
        router.push("/login")
      } else {
        console.log('✅ User authenticated:', user.email)
      }
    }
  }, [isLoading, user, isAuthenticated, pathname, router, hasChecked])

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" suppressHydrationWarning>
        <div className="text-center" suppressHydrationWarning>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" suppressHydrationWarning></div>
          <p className="mt-4 text-muted-foreground" suppressHydrationWarning>Loading...</p>
        </div>
      </div>
    )
  }

  // Don't render main content if not authenticated and we've checked
  if (hasChecked && !user && !isAuthenticated) {
    return null
  }

  const isAdminRoute = pathname?.startsWith('/admin')

  return (
    <CartProvider>
      <div className="flex flex-col min-h-screen">
        {!isAdminRoute && <Navbar />}
        <main suppressHydrationWarning className="flex-1">{children}</main>
        {!isAdminRoute && <Footer />}
      </div>
    </CartProvider>
  )
}
