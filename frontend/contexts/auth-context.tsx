"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { authApi, userApi } from "@/lib/api"
import {
  setToken,
  getToken,
  removeToken,
  setUser as setUserStorage,
  getUser,
  clearAuth,
  decodeToken,
  setTokenCookie,
  getTokenCookie,
  removeTokenCookie,
  setUserCookie,
  getUserCookie,
  removeUserCookie,
  clearAuthCookies,
} from "@/lib/auth"

export interface User {
  id: string
  _id?: string
  email: string
  name: string
  phoneNumber?: string
  role: string
  loyaltyPoints?: number
  profilePicture?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, confirmPassword?: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  // Load user from localStorage/cookies on mount
  useEffect(() => {
    setIsMounted(true)
    setIsLoading(true)

    const initAuth = async () => {
      const token = getToken() || getTokenCookie()
      const storedUser = getUser() || getUserCookie()

      if (token) {
        try {
          // 1. Set initial state from storage (fast)
          if (storedUser) {
            setUserState(storedUser)
            console.log('🔐 User authenticated from localStorage/cookies')
            console.log('👤 Current User:', storedUser)
            console.log('🎫 Current Token:', token)
            decodeToken(token) // Decode and display token info
          }

          // 2. Fetch fresh user data from backend (reliable)
          const response = await userApi.getProfile()
          // Axios response is in response.data. The actual user object is in response.data.user or response.data
          const profileData = response.data
          const freshUser = profileData?.user || profileData

          if (freshUser && (freshUser.id || freshUser._id)) {
            setUserContext(freshUser)
            console.log('✅ User profile refreshed from server')
          }

        } catch (error: any) {
          console.error("Failed to refresh session:", error)
          // If the token is invalid (e.g., 401 Unauthorized), clear auth
          if (error.response?.status === 401) {
            console.log("Token invalid or expired, clearing authentication.")
            clearAuth()
            clearAuthCookies()
            setUserState(null)
          }
        }
      }
      setIsLoading(false)
    }

    initAuth()
  }, [])

  // Helper to update user in React state + storage
  const setUserContext = (u: any | null) => {
    if (u) {
      const userData = {
        ...u,
        id: u.id || u._id,
      } as User
      setUserStorage(userData)
      setUserCookie(userData, 7)
      setUserState(userData)
    } else {
      clearAuth()
      clearAuthCookies()
      setUserState(null)
    }
  }

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      console.log('🔄 Attempting login...')

      const response = await authApi.login(email, password)

      console.log('📥 Login response:', response.data)

      // Backend returns: { message: "...", data: { token: "...", user: {...} } }
      // So the token is at response.data.data.token
      const token = (response as any).data?.data?.token || (response as any).data?.token || (response as any).token

      if (token) {
        // Save token to both localStorage and cookies
        setToken(token)
        setTokenCookie(token, 7) // 7 days expiry

        // Decode token to get default user info
        const decoded = decodeToken(token)

        // Use user object from backend if available, otherwise fallback to decoding token
        const backendUser = response.data?.data?.user || response.data?.user;
        const userData: User = backendUser ? {
          ...backendUser,
          id: backendUser._id || (backendUser as any).id || decoded.id,
        } : {
          id: decoded.id,
          email: email,
          name: email.split("@")[0],
          role: decoded.role,
        } as User

        // Save user to both localStorage and cookies
        setUserStorage(userData)
        setUserCookie(userData, 7)
        setUserState(userData)

        console.log('✅ Login successful!')
        console.log('👤 Logged in as:', userData)
        console.log('🔑 JWT Token:', token)
        console.log('📍 View token in DevTools:')
        console.log('   → Console (current tab)')
        console.log('   → Application → Local Storage → shopSphere_token')
        console.log('   → Application → Cookies → shopSphere_token')
        console.log('   → Network → login → Response')
      } else {
        console.error('❌ Token not found in response:', response.data)
        throw new Error('No token received from server')
      }
    } catch (error) {
      console.error('❌ Login failed:', error)
      throw error
    } finally {
      // Small delay to ensure state updates propagate
      setTimeout(() => {
        setIsLoading(false)
      }, 100)
    }
  }

  const register = async (name: string, email: string, password: string, confirmPassword?: string) => {
    setIsLoading(true)
    try {
      console.log('🔄 Attempting registration...')

      const response = await authApi.register(name, email, password, confirmPassword)

      if (response) {
        console.log('✅ Registration successful!')
        // No auto-login, let the UI handle redirection to login page
      }
    } catch (error) {
      console.error('❌ Registration failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    console.log('👋 Logging out...')
    try {
      // Call backend to clear HTTP-only cookie
      await authApi.logout()
    } catch (error) {
      console.error('Logout error (ignoring):', error)
    } finally {
      // Always clear local state even if backend call fails
      clearAuth()
      clearAuthCookies()
      setUserState(null)
      console.log('✅ Logout successful - Token and cookies removed')
    }
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, setUser: setUserContext, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}