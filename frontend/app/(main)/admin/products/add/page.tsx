"use client"

import { useEffect, useState } from "react"
import { adminAPI, categoryAPI, BASE_URL } from "@/lib/api"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { ArrowLeft, Upload } from "lucide-react"
import { useRouter } from "next/navigation"
import Image from "next/image"

interface Category {
    _id: string
    name: string
    slug: string
}

interface FormData {
    name: string
    description: string
    price: string
    stock: string
    category: string
    gender: string
    isFeatured: boolean
}

export default function AddProductPage() {
    const router = useRouter()
    const [categories, setCategories] = useState<Category[]>([])
    const [formData, setFormData] = useState<FormData>({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        gender: "unisex",
        isFeatured: false,
    })
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([])
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadCategories()
    }, [])

    const loadCategories = async () => {
        try {
            const response = await categoryAPI.getAll()
            if (response.data.success) {
                setCategories(response.data.data)
            }
        } catch (error) {
            toast.error("Failed to load categories")
        } finally {
            setLoading(false)
        }
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (!files) return

        const newFiles = Array.from(files)
        setImageFiles((prev) => [...prev, ...newFiles])

        // Generate preview URLs
        const newPreviews = newFiles.map((file) => URL.createObjectURL(file))
        setImagePreviewUrls((prev) => [...prev, ...newPreviews])
    }

    const removeImage = (index: number) => {
        setImagePreviewUrls((prev) => prev.filter((_, i) => i !== index))
        setImageFiles((prev) => prev.filter((_, i) => i !== index))
    }

    const handleSave = async () => {
        // Validate all required fields
        if (!formData.name || !formData.name.trim()) {
            toast.error("Product name is required")
            return
        }
        if (!formData.price || formData.price === "") {
            toast.error("Price is required")
            return
        }
        if (!formData.stock || formData.stock === "") {
            toast.error("Stock is required")
            return
        }
        if (!formData.category || formData.category === "") {
            toast.error("Please select a category")
            return
        }

        setSaving(true)
        try {
            // Build FormData to send files and other data
            const data = new FormData()
            data.append("name", formData.name.trim())
            data.append("description", formData.description.trim())
            data.append("price", String(parseFloat(formData.price)))
            data.append("stock", String(parseInt(formData.stock)))
            data.append("category", formData.category)
            data.append("gender", formData.gender)
            data.append("isFeatured", String(formData.isFeatured))

            // Append image files
            imageFiles.forEach((file) => {
                data.append("images", file)
            })

            await adminAPI.products.create(data)
            toast.success("Product created successfully!")
            router.push("/admin/products")
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || error.message || "Failed to create product"
            toast.error(errorMsg)
            console.error("Error creating product:", error)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="h-10 w-10"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Add New Product</h1>
                    <p className="text-muted-foreground mt-1">Create a new product for your store</p>
                </div>
            </div>

            {/* Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Product Details</CardTitle>
                    <CardDescription>Fill in all the required information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Product Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">Product Name *</Label>
                        <Input
                            id="name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Enter product name"
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Enter product description"
                            rows={4}
                        />
                    </div>

                    {/* Price and Stock */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="price">Price (₹) *</Label>
                            <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                placeholder="0.00"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="stock">Stock *</Label>
                            <Input
                                id="stock"
                                type="number"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {/* Category and Gender Selection */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="category">Category *</Label>
                            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat._id} value={cat._id}>
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="gender">Gender / Audience *</Label>
                            <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select audience" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="men">Men</SelectItem>
                                    <SelectItem value="women">Women</SelectItem>
                                    <SelectItem value="kids">Kids</SelectItem>
                                    <SelectItem value="unisex">Unisex</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Featured Checkbox */}
                    <div className="flex items-center gap-2">
                        <input
                            id="isFeatured"
                            type="checkbox"
                            checked={formData.isFeatured}
                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                            className="rounded border-gray-300"
                        />
                        <Label htmlFor="isFeatured" className="cursor-pointer">
                            Mark as featured product
                        </Label>
                    </div>

                    {/* Image Upload */}
                    <div className="space-y-2">
                        <Label htmlFor="images">Product Images</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition">
                            <input
                                id="images"
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                            <label htmlFor="images" className="cursor-pointer block">
                                <div className="flex flex-col items-center gap-2">
                                    <Upload className="h-8 w-8 text-gray-400" />
                                    <span className="text-sm text-gray-600">Click to upload or drag and drop</span>
                                    <span className="text-xs text-gray-500">PNG, JPG, GIF, WebP up to 5MB each (max 5 images)</span>
                                </div>
                            </label>
                        </div>

                        {/* Image Previews */}
                        {imagePreviewUrls.length > 0 && (
                            <div className="mt-4">
                                <p className="text-sm font-medium mb-3">Selected Images ({imagePreviewUrls.length}/5)</p>
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                                    {imagePreviewUrls.map((url, index) => (
                                        <div key={index} className="relative group">
                                            <Image
                                                src={url}
                                                alt={`Preview ${index + 1}`}
                                                width={100}
                                                height={100}
                                                className="w-full h-20 object-cover rounded-lg"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-6 border-t">
                        <Button
                            variant="outline"
                            onClick={() => router.back()}
                            disabled={saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1"
                        >
                            {saving ? "Creating..." : "Create Product"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
