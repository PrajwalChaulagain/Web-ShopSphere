"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { adminApi } from "@/lib/api"
import { UserForm } from "@/components/admin/user-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

export default function EditUserPage() {
    const router = useRouter()
    const params = useParams()
    const id = params.id as string
    const { toast } = useToast()

    const [user, setUser] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await adminApi.users.getById(id)
                const userData = response.data?.data || response.data || response
                setUser(userData)
            } catch (error) {
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: "Failed to load user",
                })
                router.push("/admin/users")
            } finally {
                setIsLoading(false)
            }
        }
        if (id) fetchUser()
    }, [id, router, toast])

    const handleSubmit = async (data: any, file: File | null) => {
        try {
            const formData = new FormData()
            formData.append("name", data.name)
            formData.append("email", data.email)
            formData.append("role", data.role)
            if (data.phoneNumber) formData.append("phoneNumber", data.phoneNumber)
            if (data.password) formData.append("password", data.password)
            if (file) formData.append("profilePicture", file)

            await adminApi.users.update(id, formData)

            toast({
                title: "Success",
                description: "User updated successfully",
            })
            router.push("/admin/users")
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to update user",
            })
        }
    }

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    return (
        <div className="container max-w-2xl py-10">
            <Card>
                <CardHeader>
                    <CardTitle>Edit User</CardTitle>
                    <CardDescription>
                        Update user information.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {user && (
                        <UserForm
                            initialData={user}
                            onSubmit={handleSubmit}
                            isEdit={true}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
