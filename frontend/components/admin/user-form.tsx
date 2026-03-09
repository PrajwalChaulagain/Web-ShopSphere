"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Loader2 } from "lucide-react"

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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// Schema dynamically adjusts based on isEdit
const userSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().optional(), // Made optional for edit, but validated below
    role: z.string().min(1, "Role is required"),
    phoneNumber: z.string().optional(),
})

type UserFormValues = z.infer<typeof userSchema>

interface UserFormProps {
    initialData?: UserFormValues & { _id?: string, profilePicture?: string }
    onSubmit: (data: UserFormValues, file: File | null) => Promise<void>
    isEdit?: boolean
}

import { adminApi, BASE_URL } from "@/lib/api"

export function UserForm({ initialData, onSubmit, isEdit = false }: UserFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [imagePreview, setImagePreview] = useState<string | null>(
        initialData?.profilePicture
            ? (initialData.profilePicture.startsWith('http')
                ? initialData.profilePicture
                : `${BASE_URL}${initialData.profilePicture}`)
            : null
    )
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    const form = useForm<UserFormValues>({
        resolver: zodResolver(
            userSchema.refine((data) => {
                if (!isEdit && !data.password) return false
                if (!isEdit && data.password && data.password.length < 6) return false
                return true
            }, {
                message: "Password is required and must be at least 6 characters",
                path: ["password"],
            })
        ),
        defaultValues: {
            name: initialData?.name || "",
            email: initialData?.email || "",
            password: "",
            role: initialData?.role || "user",
            phoneNumber: initialData?.phoneNumber || "",
        },
    })

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setSelectedFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (data: UserFormValues) => {
        setIsSubmitting(true)
        try {
            await onSubmit(data, selectedFile)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-x-6 sm:space-y-0">
                <Avatar className="h-24 w-24">
                    <AvatarImage src={imagePreview || ""} alt="Profile picture" />
                    <AvatarFallback className="text-xl">
                        {initialData?.name?.substring(0, 2).toUpperCase() || "?"}
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-2">
                    <Label htmlFor="picture" className="text-sm font-medium">
                        Profile Picture
                    </Label>
                    <Input
                        id="picture"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full max-w-xs"
                    />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                        id="name"
                        placeholder="John Doe"
                        {...form.register("name")}
                    />
                    {form.formState.errors.name && (
                        <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        {...form.register("email")}
                    />
                    {form.formState.errors.email && (
                        <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password">
                        {isEdit ? "Password (Leave blank to keep current)" : "Password"}
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        {...form.register("password")}
                    />
                    {form.formState.errors.password && (
                        <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                        defaultValue={initialData?.role || "user"}
                        onValueChange={(value) => form.setValue("role", value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="user">User</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                    </Select>
                    {form.formState.errors.role && (
                        <p className="text-sm text-destructive">{form.formState.errors.role.message}</p>
                    )}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                        id="phoneNumber"
                        placeholder="+1234567890"
                        {...form.register("phoneNumber")}
                    />
                </div>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isEdit ? "Update User" : "Create User"}
                </Button>
            </div>
        </form>
    )
}
