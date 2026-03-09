"use client"

import { useEffect, useState } from "react"
import { adminAPI } from "@/lib/api"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Category {
    _id: string
    name: string
    slug: string
    description?: string
    isActive: boolean
    createdAt: string
}

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
    const [deleting, setDeleting] = useState(false)

    // Form state
    const [formDialogOpen, setFormDialogOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [formData, setFormData] = useState({
        name: "",
        description: "",
    })
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        loadCategories()
    }, [])

    const loadCategories = async () => {
        setLoading(true)
        try {
            const response = await adminAPI.categories.getAll()
            if (response.data.success) {
                setCategories(response.data.data)
            }
        } catch (error: any) {
            toast.error("Failed to load categories")
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!categoryToDelete) return

        setDeleting(true)
        try {
            await adminAPI.categories.delete(categoryToDelete._id)
            toast.success("Category deleted successfully")
            setDeleteDialogOpen(false)
            setCategoryToDelete(null)
            loadCategories()
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to delete category")
        } finally {
            setDeleting(false)
        }
    }

    const handleSave = async () => {
        if (!formData.name) {
            toast.error("Category name is required")
            return
        }

        setSaving(true)
        try {
            const data = {
                name: formData.name,
                description: formData.description,
                isActive: true
            }

            if (editingCategory) {
                await adminAPI.categories.update(editingCategory._id, data)
                toast.success("Category updated successfully")
            } else {
                await adminAPI.categories.create(data)
                toast.success("Category created successfully")
            }

            setFormDialogOpen(false)
            resetForm()
            loadCategories()
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to save category")
        } finally {
            setSaving(false)
        }
    }

    const openEditDialog = (category: Category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name,
            description: category.description || "",
        })
        setFormDialogOpen(true)
    }

    const openCreateDialog = () => {
        setEditingCategory(null)
        resetForm()
        setFormDialogOpen(true)
    }

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
        })
        setEditingCategory(null)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
                    <p className="text-muted-foreground mt-2">
                        Organize your products with categories
                    </p>
                </div>
                <Button onClick={openCreateDialog}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                </Button>
            </div>

            {/* Categories Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Categories ({categories.length})</CardTitle>
                    <CardDescription>Manage product categories for your store</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Slug</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <div className="flex items-center justify-center">
                                            <div className="h-6 w-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : categories.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8">
                                        <FolderTree className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                                        <p className="text-muted-foreground">No categories found</p>
                                        <Button onClick={openCreateDialog} variant="outline" size="sm" className="mt-4">
                                            Create your first category
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                categories.map((category) => (
                                    <TableRow key={category._id}>
                                        <TableCell className="font-medium">{category.name}</TableCell>
                                        <TableCell>
                                            <code className="text-xs bg-accent px-2 py-1 rounded">{category.slug}</code>
                                        </TableCell>
                                        <TableCell className="max-w-md truncate">
                                            {category.description || <span className="text-muted-foreground">No description</span>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={category.isActive ? "default" : "secondary"}>
                                                {category.isActive ? "Active" : "Inactive"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {new Date(category.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => openEditDialog(category)}
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        setCategoryToDelete(category)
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingCategory ? "Edit Category" : "Create Category"}</DialogTitle>
                        <DialogDescription>
                            {editingCategory ? "Update the category details below" : "Add a new category to organize your products"}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Category Name *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Electronics, Clothing, Books"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Describe this category..."
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setFormDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving ? "Saving..." : (editingCategory ? "Update" : "Create")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Category</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{categoryToDelete?.name}"? This will affect all products in this category.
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
