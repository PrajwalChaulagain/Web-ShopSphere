"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoreHorizontal, Trash2, Shield, UserCircle, Plus, ChevronLeft, ChevronRight, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { adminApi } from "@/lib/api"
import { toast } from "sonner"

interface User {
    _id: string
    name: string
    email: string
    role: 'user' | 'admin'
    profilePicture?: string
    createdAt: string
}

interface PaginationData {
    total: number
    currentPage: number
    totalPages: number
    limit: number
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [roleDialogOpen, setRoleDialogOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [newRole, setNewRole] = useState<'user' | 'admin'>('user')
    const [currentPage, setCurrentPage] = useState(1)
    const [searchQuery, setSearchQuery] = useState("")
    const [paginationData, setPaginationData] = useState<PaginationData | null>(null)
    const router = useRouter()

    const ITEMS_PER_PAGE = 10

    useEffect(() => {
        fetchUsers(currentPage, searchQuery)
    }, [])

    const fetchUsers = async (page: number = 1, search: string = "") => {
        setIsLoading(true)
        try {
            const result = await adminApi.users.getAll(page, ITEMS_PER_PAGE, search)
            const userData = result.data?.data || result.data || result
            const paginationInfo = result.data?.pagination

            if (Array.isArray(userData)) {
                setUsers(userData)
            } else {
                setUsers([])
            }

            if (paginationInfo) {
                setPaginationData(paginationInfo)
            }
        } catch (error) {
            console.error('Failed to fetch users:', error)
            toast.error('Failed to fetch users')
            setUsers([])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSearch = (value: string) => {
        setSearchQuery(value)
        setCurrentPage(1)
        fetchUsers(1, value)
    }

    const handlePageChange = (newPage: number) => {
        setCurrentPage(newPage)
        fetchUsers(newPage, searchQuery)
    }

    const handleDeleteUser = async () => {
        if (!selectedUser) return

        try {
            await adminApi.deleteUser(selectedUser._id)
            toast.success('User deleted successfully')
            fetchUsers(currentPage, searchQuery)
        } catch (error: any) {
            console.error('Failed to delete user:', error)
            toast.error(error.message || 'Failed to delete user')
        } finally {
            setDeleteDialogOpen(false)
            setSelectedUser(null)
        }
    }

    const handleChangeRole = async () => {
        if (!selectedUser) return

        try {
            await adminApi.updateUserRole(selectedUser._id, newRole)
            toast.success(`User role changed to ${newRole} successfully`)
            fetchUsers(currentPage, searchQuery)
        } catch (error: any) {
            console.error('Failed to change user role:', error)
            toast.error(error.message || 'Failed to change user role')
        } finally {
            setRoleDialogOpen(false)
            setSelectedUser(null)
        }
    }

    const openDeleteDialog = (user: User) => {
        setSelectedUser(user)
        setDeleteDialogOpen(true)
    }

    const openRoleDialog = (user: User) => {
        setSelectedUser(user)
        setNewRole(user.role === 'admin' ? 'user' : 'admin')
        setRoleDialogOpen(true)
    }

    if (isLoading && users.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Users Management</h1>
                    <p className="text-slate-600 mt-2">Manage all users in the system</p>
                </div>
                <Button onClick={() => router.push('/admin/users/create')} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add User
                </Button>
            </div>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>All Users ({paginationData?.total || 0})</CardTitle>
                            <CardDescription>A list of all users including their name, email, and role</CardDescription>
                        </div>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name, email, or phone..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Created At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                            No users found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    users.map((user) => (
                                        <TableRow key={user._id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-10 w-10">
                                                        <AvatarImage src={user.profilePicture} alt={user.name} />
                                                        <AvatarFallback className="bg-primary/10 text-primary">
                                                            {user.name?.charAt(0).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="font-medium text-slate-900">{user.name}</div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-slate-600">{user.email}</TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={user.role === 'admin' ? 'default' : 'secondary'}
                                                    className={user.role === 'admin' ? 'bg-purple-600' : ''}
                                                >
                                                    {user.role === 'admin' ? (
                                                        <Shield className="h-3 w-3 mr-1" />
                                                    ) : (
                                                        <UserCircle className="h-3 w-3 mr-1" />
                                                    )}
                                                    {user.role}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-slate-600">
                                                {new Date(user.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => router.push(`/admin/users/${user._id}`)}
                                                        >
                                                            View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => router.push(`/admin/users/${user._id}/edit`)}
                                                        >
                                                            Edit User
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => openRoleDialog(user)}>
                                                            Change Role to {user.role === 'admin' ? 'User' : 'Admin'}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => openDeleteDialog(user)}
                                                            className="text-red-600 focus:text-red-600"
                                                        >
                                                            <Trash2 className="h-4 w-4 mr-2" />
                                                            Delete User
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination */}
                    {paginationData && paginationData.totalPages > 1 && (
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-slate-600">
                                Page {paginationData.currentPage} of {paginationData.totalPages} ({paginationData.total} total users)
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(paginationData.currentPage - 1)}
                                    disabled={paginationData.currentPage === 1}
                                    className="gap-1"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(paginationData.currentPage + 1)}
                                    disabled={paginationData.currentPage === paginationData.totalPages}
                                    className="gap-1"
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the user account for{' '}
                            <span className="font-semibold">{selectedUser?.name}</span> and remove their data from the system.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteUser}
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Role Change Confirmation Dialog */}
            <AlertDialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Change User Role</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to change <span className="font-semibold">{selectedUser?.name}</span>'s role from{' '}
                            <span className="font-semibold">{selectedUser?.role}</span> to{' '}
                            <span className="font-semibold">{newRole}</span>?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleChangeRole}>
                            Change Role
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
