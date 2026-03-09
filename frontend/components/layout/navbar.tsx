"use client"

import { useAuth } from "@/contexts/auth-context"
import { useCart } from "@/contexts/cart-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ShoppingBag, User, LogOut } from "lucide-react"
import { BASE_URL } from "@/lib/api"
import Link from "next/link"

import { useState, useEffect } from "react"

export function Navbar() {
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  // Prevent hydration mismatch by returning null or a simplified version during SSR
  if (!isMounted) {
    return (
      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-white/80 backdrop-blur-xl h-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-primary/20 rounded-xl" />
              <div className="w-24 h-6 bg-slate-100 rounded-lg" />
            </div>
          </div>
        </div>
      </nav>
    )
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-white/80 backdrop-blur-xl" suppressHydrationWarning>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" suppressHydrationWarning>
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
              <span className="text-primary-foreground font-black text-xl">S</span>
            </div>
            <span className="font-black text-xl tracking-tight text-slate-900 leading-none">ShopSphere</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-10">
            <Link
              href="/"
              className="text-sm font-bold text-slate-500 hover:text-primary transition-all relative group"
            >
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
            <Link
              href="/products"
              className="text-sm font-bold text-slate-500 hover:text-primary transition-all relative group"
            >
              All Products
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
            <Link
              href="/products?gender=men"
              className="text-sm font-bold text-slate-500 hover:text-primary transition-all relative group"
            >
              Men
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
            <Link
              href="/products?gender=women"
              className="text-sm font-bold text-slate-500 hover:text-primary transition-all relative group"
            >
              Women
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
            <Link
              href="/products?gender=kids"
              className="text-sm font-bold text-slate-500 hover:text-primary transition-all relative group"
            >
              Kids
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon" className="relative text-slate-500 hover:text-primary transition-colors">
              <Link href="/cart">
                <ShoppingBag className="w-6 h-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-in zoom-in">
                    {totalItems}
                  </span>
                )}
              </Link>
            </Button>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-11 w-11 rounded-2xl p-0.5 border border-slate-100 ring-2 ring-transparent hover:ring-primary/10 transition-all">
                  <Avatar className="h-full w-full rounded-xl">
                    <AvatarImage
                      src={user?.profilePicture ? (user.profilePicture.startsWith('http') ? user.profilePicture : `${BASE_URL}${user.profilePicture}`) : ""}
                      alt={user?.name}
                    />
                    <AvatarFallback className="bg-slate-900 text-white font-bold rounded-xl">
                      {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl border-slate-100 shadow-2xl">
                <div className="flex flex-col space-y-1 p-3 bg-slate-50 rounded-xl mb-2">
                  <p className="text-sm font-bold text-slate-900">{user?.name || "Guest"}</p>
                  <p className="text-xs font-medium text-slate-500 truncate">{user?.email || "Explore the store"}</p>
                </div>
                {user ? (
                  <>
                    <DropdownMenuSeparator className="my-2 bg-slate-100" />
                    <DropdownMenuItem asChild>
                      <Link
                        href={user.role === 'admin' ? "/admin/dashboard" : "/user"}
                        className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg font-bold text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg font-bold text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors">
                        <User className="w-4 h-4" />
                        Profile Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-2 bg-slate-100" />
                    <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 cursor-pointer p-2.5 rounded-lg font-bold text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link href="/login" className="flex items-center justify-center p-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors">
                      Sign In
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  )
}
