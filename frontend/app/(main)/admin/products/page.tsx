"use client"

import { useEffect, useState } from "react"
import { adminAPI, categoryAPI, BASE_URL } from "@/lib/api"
import { formatPrice } from "@/lib/utils"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, Package, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import Image from "next/image"

interface Product {
    _id: string
    name: string
    description: string
    price: number
    stock: number
    images: string[]
    category: {
        _id: string
        name: string
    }
    isFeatured: boolean
}

interface Category {
    _id: string
    name: string
    slug: string
}

export default function AdminProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<string>("all")
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [productToDelete, setProductToDelete] = useState<Product | null>(null)
    const [deleting, setDeleting] = useState(false)

    // Form state for create/edit
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        isFeatured: false,
    })
    const [imageFiles, setImageFiles] = useState<File[]>([])
    const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([])
    const [existingImageUrls, setExistingImageUrls] = useState<string[]>([])
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadProducts()
        loadCategories()
    }, [])

    const loadProducts = async () => {
        setLoading(true)
        try {
            const response = await adminAPI.products.getAll()
            if (response.data.success) {
                setProducts(response.data.data)
            }
        } catch (error: any) {
            toast.error("Failed to load products")
        } finally {
            setLoading(false)
        }
    }

    const loadCategories = async () => {
        try {
            const response = await categoryAPI.getAll()
            if (response.data.success) {
                setCategories(response.data.data)
            }
        } catch (error) {
            console.error("Failed to load categories")
        }
    }

    const handleDelete = async () => {
        if (!productToDelete) return

        setDeleting(true)
        try {
            await adminAPI.products.delete(productToDelete._id)
            toast.success("Product deleted successfully")
            setDeleteDialogOpen(false)
            setProductToDelete(null)
            loadProducts()
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete product")
        } finally {
            setDeleting(false)
        }
    }

    const handleSave = async () => {
        // Validate all required fields
        if (!formData.name || !formData.name.trim()) {
            toast.error("Product name is required")
            console.log("Validation failed: name is empty")
            return
        }
        if (!formData.price || formData.price === "") {
            toast.error("Price is required")
            console.log("Validation failed: price is empty")
            return
        }
        if (!formData.stock || formData.stock === "") {
            toast.error("Stock is required")
            console.log("Validation failed: stock is empty")
            return
        }
        if (!formData.category || formData.category === "") {
            toast.error("Please select a category")
            console.log("Validation failed: category is empty")
            return
        }

        setSaving(true)
        console.log("Attempting to save product:", formData)
        try {
            // Build FormData to send files and other data
            const data = new FormData()
            data.append("name", formData.name.trim())
            data.append("description", formData.description.trim())
            data.append("price", String(parseFloat(formData.price)))
            data.append("stock", String(parseInt(formData.stock)))
            data.append("category", formData.category)
            data.append("isFeatured", String(formData.isFeatured))

            // For edit mode: send images to keep as comma-separated string
            if (editingProduct && existingImageUrls.length > 0) {
                data.append("_keepImages", existingImageUrls.join("|"))
            }

            // Append new image files
            imageFiles.forEach((file) => {
                console.log("Adding image:", file.name)
                data.append("images", file)
            })

            console.log("FormData prepared, new images count:", imageFiles.length, "images to keep:", existingImageUrls.length)

            if (editingProduct) {
                console.log("Updating product:", editingProduct._id)
                await adminAPI.products.update(editingProduct._id, data)
                toast.success("Product updated successfully")
            } else {
                console.log("Creating new product")
                await adminAPI.products.create(data)
                toast.success("Product created successfully")
            }

            setFormDialogOpen(false)
            resetForm()
            await loadProducts()
        } catch (error: any) {
            console.error("Error saving product:", error)
            console.error("Error response:", error.response?.data)
            const errorMsg = error.response?.data?.message || error.message || "Failed to save product"
            const errorDetails = error.response?.data?.error || null
            console.log("Error details:", errorDetails)
            toast.error(errorMsg)
            if (errorDetails) {
                console.error("Validation error details:", errorDetails)
            }
        } finally {
            setSaving(false)
        }
    }

    const openEditDialog = (product: Product) => {
        setEditingProduct(product)
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price.toString(),
            stock: product.stock.toString(),
            category: product.category._id,
            isFeatured: product.isFeatured,
        })
        const existingImgs = (product.images || []).map((url: string) =>
            url.startsWith('http') ? url : `${BASE_URL}${url}`
        )
        setExistingImageUrls(existingImgs)
        setImagePreviewUrls(existingImgs)
        setImageFiles([])
        setFormDialogOpen(true)
    }

    const openCreateDialog = () => {
        setEditingProduct(null)
        resetForm()
        setFormDialogOpen(true)
    }

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            price: "",
            stock: "",
            category: "",
            isFeatured: false,
        })
        setImageFiles([])
        setImagePreviewUrls([])
        setExistingImageUrls([])
        setEditingProduct(null)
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
        const isExistingImage = index < existingImageUrls.length
        
        if (isExistingImage) {
            // Remove from existing images
            setExistingImageUrls((prev) => prev.filter((_, i) => i !== index))
            setImagePreviewUrls((prev) => prev.filter((_, i) => i !== index))
        } else {
            // Remove from new images
            const newFileIndex = index - existingImageUrls.length
            setImageFiles((prev) => prev.filter((_, i) => i !== newFileIndex))
            setImagePreviewUrls((prev) => prev.filter((_, i) => i !== index))
        }
    }

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.description.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = selectedCategory === "all" || product.category._id === selectedCategory
        return matchesSearch && matchesCategory
    })

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Products</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage your product inventory
                    </p>
                </div>
                <Button onClick={openCreateDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                    <CardDescription>Search and filter products</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Search</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="All Categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Categories</SelectItem>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat._id} value={cat._id}>
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Products Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Products ({filteredProducts.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">Image</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Stock</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        <div className="flex items-center justify-center">
                                            <div className="h-6 w-6 border-2 border border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredProducts.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                        <p className="text-muted-foreground">No products found</p>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredProducts.map((product) => (
                                    <TableRow key={product._id}>
                                        <TableCell>
                                            {product.images?.[0] ? (
                                                <Image
                                                    src={product.images[0]}
                                                    alt={product.name}
                                                    width={60}
                                                    height={60}
                                                    className="rounded-lg object-cover"
                                                />
                                            ) : (
                                                <div className="w-[60px] h-[60px] bg-accent rounded-lg flex items-center justify-center">
                                                    <Package className="h-6 w-6 text-muted-foreground" />
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            <div>
                                                <p>{product.name}</p>
                                                {product.isFeatured && (
                                                    <Badge variant="secondary" className="mt-1">Featured</Badge>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>{product.category?.name || "N/A"}</TableCell>
                                        <TableCell className="font-semibold">{formatPrice(product.price)}</TableCell>
                                        <TableCell>
                                            <Badge variant={product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive"}>
                                                {product.stock} in stock
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {product.stock === 0 ? (
                                                <Badge variant="destructive">Out of Stock</Badge>
                                            ) : product.stock <= 5 ? (
                                                <Badge variant="secondary" className="bg-orange-500/10 text-orange-600">Low Stock</Badge>
                                            ) : (
                                                <Badge variant="default" className="bg-green-500/10 text-green-600">In Stock</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => openEditDialog(product)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setProductToDelete(product)
                                                        setDeleteDialogOpen(true)
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create/Edit Dialog */}
            <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{editingProduct ? "Edit Product" : "Create Product"}</DialogTitle>
                        <DialogDescription>
                            {editingProduct ? "Update the product details below" : "Fill in the product details below"}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Product Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter product name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Enter product description"
                                rows={3}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">Price *</Label>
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
                            <Label htmlFor="images">Product Images (Optional)</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-gray-400 transition">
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
                                        <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        <span className="text-sm text-gray-600">Click to upload or drag and drop</span>
                                        <span className="text-xs text-gray-500">PNG, JPG, GIF, WebP up to 5MB each (max 5 images)</span>
                                    </div>
                                </label>
                            </div>
                            {imagePreviewUrls.length > 0 && (
                                <div className="grid grid-cols-3 gap-2 mt-4">
                                    {imagePreviewUrls.map((url, index) => (
                                        <div key={index} className="relative group">
                                            <Image
                                                src={url}
                                                alt={`Preview ${index + 1}`}
                                                width={100}
                                                height={100}
                                                className="w-full h-24 object-cover rounded-lg"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-0 right-0 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                                            >
                                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="featured"
                                checked={formData.isFeatured}
                                onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                className="h-4 w-4 rounded border-gray-300"
                            />
                            <Label htmlFor="featured" className="cursor-pointer">Mark as featured product</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setFormDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? "Saving..." : (editingProduct ? "Update" : "Create")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Product</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{productToDelete?.name}"? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                            {deleting ? "Deleting..." : "Delete"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
