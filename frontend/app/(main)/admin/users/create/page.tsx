"use client"

import { useRouter } from "next/navigation"
import { useToast } from "@/components/ui/use-toast"
import { adminApi } from "@/lib/api"
import { UserForm } from "@/components/admin/user-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CreateUserPage() {
    const router = useRouter()
    const { toast } = useToast()

    const handleSubmit = async (data: any, file: File | null) => {
        try {
            const formData = new FormData()
            formData.append("name", data.name)
            formData.append("email", data.email)
            formData.append("password", data.password)
            formData.append("role", data.role)
            if (data.phoneNumber) formData.append("phoneNumber", data.phoneNumber)
            if (file) formData.append("profilePicture", file)

            await adminApi.createUser(formData)

            toast({
                title: "Success",
                description: "User created successfully",
            })
            router.push("/admin/users")
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: error.message || "Failed to create user",
            })
        }
    }

    return (
        <div className="container max-w-2xl py-10">
            <Card>
                <CardHeader>
                    <CardTitle>Create New User</CardTitle>
                    <CardDescription>
                        Add a new user to the system.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <UserForm onSubmit={handleSubmit} />
                </CardContent>
            </Card>
        </div>
    )
}
