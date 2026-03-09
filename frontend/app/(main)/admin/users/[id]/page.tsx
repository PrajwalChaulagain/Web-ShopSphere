"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { useToast } from "@/components/ui/use-toast"
import { adminApi, BASE_URL } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Loader2, ArrowLeft, Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function ViewUserPage() {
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
                const userData = response.data?.data || response.data || response // Handle wrapper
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

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )
    }

    if (!user) return null

    return (
        <div className="container max-w-2xl py-10">
            <div className="mb-6">
                <Button variant="ghost" asChild>
                    <Link href="/admin/users">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Users
                    </Link>
                </Button>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-start gap-6 space-y-0">
                    <Avatar className="h-24 w-24">
                        <AvatarImage
                            src={
                                user.profilePicture?.startsWith('http')
                                    ? user.profilePicture
                                    : user.profilePicture ? `${BASE_URL}${user.profilePicture}` : ""
                            }
                            alt={user.name}
                        />
                        <AvatarFallback className="text-2xl">
                            {user.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                        <CardTitle className="text-2xl">{user.name}</CardTitle>
                        <CardDescription>{user.email}</CardDescription>
                        <div className="pt-2">
                            <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                                {user.role}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <div className="font-semibold mb-1">User ID</div>
                            <div className="text-muted-foreground">{user._id}</div>
                        </div>
                        <div>
                            <div className="font-semibold mb-1">Phone Number</div>
                            <div className="text-muted-foreground">{user.phoneNumber || "-"}</div>
                        </div>
                        <div>
                            <div className="font-semibold mb-1">Joined Date</div>
                            <div className="text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</div>
                        </div>
                        <div>
                            <div className="font-semibold mb-1">Last Updated</div>
                            <div className="text-muted-foreground">{new Date(user.updatedAt).toLocaleDateString()}</div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end border-t pt-6">
                    <Button asChild>
                        <Link href={`/admin/users/${user._id}/edit`}>
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit User
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
