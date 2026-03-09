"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { userApi, BASE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Camera, User, Mail, Shield, Save, Trash2, Key, CheckCircle2, ChevronLeft } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

export default function ProfilePage() {
    const { user, setUser, isLoading: isAuthLoading } = useAuth()
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [isPasswordLoading, setIsPasswordLoading] = useState(false)
    const [isMounted, setIsMounted] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (isMounted && !user && !isAuthLoading) {
            router.push("/login")
        }
    }, [isMounted, user, isAuthLoading, router])

    const [formData, setFormData] = useState({
        name: "",
        email: "",
    })

    const [passwordData, setPasswordData] = useState({
        newPassword: "",
        confirmPassword: "",
    })

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
            })
        }
    }, [user])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target
        setFormData(prev => ({ ...prev, [id]: value }))
    }

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target
        setPasswordData(prev => ({ ...prev, [id]: value }))
    }

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user?.id) return

        setIsLoading(true)
        try {
            const response = await userApi.updateProfile(user.id, formData)
            const updatedUser = response.data?.user || (response.data as any)
            if (updatedUser) {
                setUser(updatedUser)
                toast.success("Profile updated successfully")
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to update profile")
        } finally {
            setIsLoading(false)
        }
    }

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !user?.id) return

        const uploadData = new FormData()
        uploadData.append("profilePicture", file)

        setIsLoading(true)
        try {
            const response = await userApi.uploadPicture(user.id, uploadData)
            const updatedUser = response.data?.user || (response.data as any)
            if (updatedUser) {
                setUser(updatedUser)
                toast.success("Profile picture updated")
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to upload image")
        } finally {
            setIsLoading(false)
        }
    }

    const onPasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user?.id) return

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error("Passwords do not match")
        }

        if (passwordData.newPassword.length < 6) {
            return toast.error("Password must be at least 6 characters")
        }

        setIsPasswordLoading(true)
        try {
            await userApi.updateProfile(user.id, {
                password: passwordData.newPassword
            })
            toast.success("Password updated successfully")
            setPasswordData({
                newPassword: "",
                confirmPassword: "",
            })
        } catch (error: any) {
            toast.error(error.message || "Failed to update password")
        } finally {
            setIsPasswordLoading(false)
        }
    }

    if (!isMounted || !user) return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    )

    return (
        <div className="min-h-screen bg-slate-50/50 py-12 px-4 sm:px-6 lg:px-8" suppressHydrationWarning>
            <div className="max-w-4xl mx-auto space-y-10" suppressHydrationWarning>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <Link href="/user" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-primary transition-colors group">
                            <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                            Back to Dashboard
                        </Link>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Profile Settings</h1>
                        <p className="text-slate-500 font-medium pt-1">Manage your account information and security</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-2xl shadow-lg shadow-slate-900/20">
                        <Shield className="w-5 h-5 text-primary" />
                        <span className="text-sm font-bold capitalize">{user.role} Account</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="rounded-3xl border-slate-100 shadow-sm overflow-hidden h-fit">
                            <CardContent className="p-8 flex flex-col items-center">
                                <div className="relative group">
                                    <Avatar className="w-32 h-32 rounded-3xl ring-4 ring-white shadow-2xl transition-transform group-hover:scale-105">
                                        <AvatarImage src={user.profilePicture ? (user.profilePicture.startsWith('http') ? user.profilePicture : `${BASE_URL}${user.profilePicture}`) : undefined} className="object-cover" />
                                        <AvatarFallback className="bg-slate-900 text-white text-4xl font-black">
                                            {user.name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute -bottom-2 -right-2 bg-primary text-white p-2.5 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"
                                    >
                                        <Camera className="w-5 h-5" />
                                    </button>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleImageUpload}
                                        className="hidden"
                                        accept="image/*"
                                    />
                                </div>

                                <div className="text-center mt-6 space-y-1">
                                    <h3 className="text-xl font-bold text-slate-900">{user.name}</h3>
                                    <p className="text-sm text-slate-400 font-medium">{user.email}</p>
                                </div>

                                <div className="w-full mt-8 pt-6 border-t border-slate-50 space-y-3">
                                    <div className="flex items-center gap-2 text-xs font-bold text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Verified Account
                                    </div>
                                    <Button variant="ghost" className="w-full rounded-xl font-bold text-red-500 hover:text-red-600 hover:bg-red-50 transition-all">
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Delete Account
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-2 space-y-8">
                        <Card className="rounded-3xl border-slate-100 shadow-sm">
                            <CardHeader className="p-8 pb-4">
                                <CardTitle className="text-xl font-black flex items-center gap-2">
                                    <User className="w-5 h-5 text-primary" />
                                    Personal Information
                                </CardTitle>
                                <CardDescription className="font-medium">Update your basic profile details</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 pt-4">
                                <form onSubmit={handleProfileUpdate} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name" className="font-bold text-slate-700 ml-1">Full Name</Label>
                                            <div className="relative">
                                                <Input
                                                    id="name"
                                                    value={formData.name}
                                                    onChange={handleInputChange}
                                                    className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all pl-11"
                                                />
                                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email" className="font-bold text-slate-700 ml-1">Email Address</Label>
                                            <div className="relative">
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all pl-11"
                                                />
                                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <Button
                                            type="submit"
                                            disabled={isLoading}
                                            className="h-12 px-8 rounded-xl bg-slate-900 hover:bg-primary text-white font-bold transition-all active:scale-95 group shadow-lg shadow-slate-900/10"
                                        >
                                            {isLoading ? (
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" />
                                                    Save Profile
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>

                        <Card className="rounded-3xl border-slate-100 shadow-sm overflow-hidden">
                            <CardHeader className="p-8 pb-4">
                                <CardTitle className="text-xl font-black flex items-center gap-2">
                                    <Key className="w-5 h-5 text-primary" />
                                    Account Security
                                </CardTitle>
                                <CardDescription className="font-medium">Change your password to keep your account secure</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8 pt-4">
                                <form onSubmit={onPasswordSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="newPassword" className="font-bold text-slate-700 ml-1">New Password</Label>
                                            <Input
                                                id="newPassword"
                                                type="password"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                placeholder="••••••••"
                                                className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="confirmPassword" className="font-bold text-slate-700 ml-1">Confirm Password</Label>
                                            <Input
                                                id="confirmPassword"
                                                type="password"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                                placeholder="••••••••"
                                                className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <Button
                                            type="submit"
                                            disabled={isPasswordLoading}
                                            className="h-12 px-8 rounded-xl bg-slate-900 hover:bg-primary text-white font-bold transition-all active:scale-95 group shadow-lg shadow-slate-900/10"
                                        >
                                            {isPasswordLoading ? (
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                            ) : (
                                                <>
                                                    <Key className="w-4 h-4 mr-2 group-hover:-rotate-12 transition-transform" />
                                                    Update Password
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}
