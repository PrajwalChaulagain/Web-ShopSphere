import axios from "axios";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Support cookies and credentials
});

import { getToken } from "./auth";

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;

// ========== AUTH API ==========
export const authAPI = {
  register: (name: string, email: string, password: string, confirmPassword?: string) =>
    api.post("/api/auth/register", { name, email, password, confirmPassword }),
  login: (email: string, password: string) =>
    api.post("/api/auth/login", { email, password }),
  logout: () => api.post("/api/auth/logout"),
  getProfile: () => api.get("/api/profile"),
  forgotPassword: (email: string) =>
    api.post("/api/auth/forgot-password", { email }),
  resetPassword: (token: string, newPassword: string, confirmPassword: string) =>
    api.post("/api/auth/reset-password", { token, newPassword, confirmPassword }),
};

// Backward compatibility - export as authApi (lowercase)
export const authApi = authAPI;

// User API (for profile operations)
export const userAPI = {
  getProfile: () => api.get("/api/profile"),
  updateProfile: (id: string, data: any) => api.put("/api/profile", data),
  uploadPicture: (id: string, data: FormData) => api.post("/api/profile/upload", data, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
};

// Backward compatibility
export const userApi = userAPI;

// ========== CATEGORY API ==========
export const categoryAPI = {
  getAll: () => api.get("/api/categories"),
  getBySlug: (slug: string) => api.get(`/api/categories/${slug}`),
};

// ========== PRODUCT API ==========
export const productAPI = {
  getAll: (params?: any) => api.get("/api/products", { params }),
  getById: (id: string) => api.get(`/api/products/${id}`),
  search: (search: string) => api.get(`/api/products?search=${search}`),
  getByCategory: (categoryId: string) => api.get(`/api/products?category=${categoryId}`),
};

// ========== CART API ==========
export const cartAPI = {
  get: () => api.get("/api/cart"),
  add: (productId: string, quantity: number) =>
    api.post("/api/cart", { productId, quantity }),
  update: (productId: string, quantity: number) =>
    api.put(`/api/cart/${productId}`, { quantity }),
  remove: (productId: string) => api.delete(`/api/cart/${productId}`),
};

// ========== ORDER API ==========
export const orderAPI = {
  create: (data: any) => api.post("/api/orders", data),
  getMy: () => api.get("/api/orders/my"),
};

// ========== PAYMENT API ==========
export const paymentAPI = {
  initiateEsewa: (orderId: string) => api.post(`/api/payment/esewa/initiate/${orderId}`),
  verifyEsewa: (data: string) => api.get("/api/payment/esewa/verify", { params: { data } }),
  cancelEsewa: (orderId: string) => api.post(`/api/payment/esewa/cancel/${orderId}`),
};

// ========== ADMIN API ==========
export const adminAPI = {
  // Users
  users: {
    getAll: (page?: number, limit?: number, search?: string) => 
      api.get("/api/admin/users", { params: { page, limit, search } }),
    getById: (id: string) => api.get(`/api/admin/users/${id}`),
    create: (data: FormData) => api.post("/api/admin/users", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
    update: (id: string, data: FormData) => api.put(`/api/admin/users/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
    delete: (id: string) => api.delete(`/api/admin/users/${id}`),
    changeRole: (id: string, role: string) =>
      api.patch(`/api/admin/users/${id}/role`, { role }),
  },

  // Categories
  categories: {
    getAll: () => api.get("/api/admin/categories"),
    getById: (id: string) => api.get(`/api/admin/categories/${id}`),
    create: (data: any) => api.post("/api/admin/categories", data),
    update: (id: string, data: any) => api.put(`/api/admin/categories/${id}`, data),
    delete: (id: string) => api.delete(`/api/admin/categories/${id}`),
  },

  // Products
  products: {
    getAll: (params?: any) => api.get("/api/admin/products", { params }),
    getById: (id: string) => api.get(`/api/admin/products/${id}`),
    create: (data: FormData) => api.post("/api/admin/products", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
    update: (id: string, data: FormData) => api.put(`/api/admin/products/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
    delete: (id: string) => api.delete(`/api/admin/products/${id}`),
  },

  // Orders
  orders: {
    getAll: (params?: any) => api.get("/api/admin/orders", { params }),
    getById: (id: string) => api.get(`/api/admin/orders/${id}`),
    updateStatus: (id: string, status: string) =>
      api.put(`/api/admin/orders/${id}/status`, { status }),
  },
};

// ========== BACKWARD COMPATIBILITY EXPORTS ==========
// Support both camelCase (new) and lowercase (old) naming

// Admin API (lowercase) with convenience methods
export const adminApi = {
  ...adminAPI,
  // Direct method access for backward compatibility
  getUsers: (page?: number, limit?: number, search?: string) => adminAPI.users.getAll(page, limit, search),
  getOrders: () => adminAPI.orders.getAll(),
  getProducts: (params?: any) => adminAPI.products.getAll(params),
  getCategories: () => adminAPI.categories.getAll(),
  deleteUser: (id: string) => adminAPI.users.delete(id),
  updateUserRole: (id: string, role: string) => adminAPI.users.changeRole(id, role),
  createUser: (data: FormData) => adminAPI.users.create(data),
  updateUser: (id: string, data: FormData) => adminAPI.users.update(id, data),
  getUser: (id: string) => adminAPI.users.getById(id),
};

// Product API (lowercase)
export const productApi = productAPI;

// Order API (lowercase) with convenience methods  
export const orderApi = {
  ...orderAPI,
  // Direct method access for backward compatibility
  getAll: (params?: any) => orderAPI.getMy(), // Or use admin endpoint if needed
  getMyOrders: () => orderAPI.getMy(),
};

// Category API (lowercase)
export const categoryApi = categoryAPI;

// Cart API (lowercase)
export const cartApi = cartAPI;

// Payment API (lowercase)
export const paymentApi = paymentAPI;

// ========== TYPE EXPORTS (for compatibility) ==========
export type OrderData = any; // Define proper type if needed
export type ProductData = any; // Define proper type if needed
export type CartData = {
  items: CartItemData[];
  totalPrice: number;
};
export type CartItemData = {
  product: ProductData;
  quantity: number;
  price: number;
  _id: string;
};
