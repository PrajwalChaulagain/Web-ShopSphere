"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartApi, CartData, CartItemData, ProductData } from '@/lib/api';
import { useAuth } from './auth-context';
import { toast } from 'sonner';

interface CartContextType {
    cart: CartData | null;
    isLoading: boolean;
    addToCart: (product: ProductData, quantity: number) => Promise<void>;
    updateQuantity: (productId: string, quantity: number) => Promise<void>;
    removeFromCart: (productId: string) => Promise<void>;
    clearCart: () => void;
    totalItems: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [cart, setCart] = useState<CartData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        if (isAuthenticated) {
            fetchCart();
        } else {
            setCart(null);
        }
    }, [isAuthenticated]);

    const fetchCart = async () => {
        // Safety check: ensure token exists before fetching
        const token = typeof window !== 'undefined' ? (localStorage.getItem('shopSphere_token') || localStorage.getItem('token')) : null;
        if (!token) {
            console.log('🛒 No token found, skipping cart fetch');
            return;
        }

        setIsLoading(true);
        try {
            const response = await cartApi.get();
            // backend returns { success: true, data: cart }
            const payload = response.data;
            const cartData = payload?.data || payload;

            if (cartData && Array.isArray(cartData.items)) {
                setCart(cartData);
            } else {
                console.warn('🛒 Received malformed cart data:', payload);
                setCart({ items: [], totalPrice: 0 } as any);
            }
        } catch (error: any) {
            if (error.response?.status === 401) {
                console.log('🛒 Cart fetch failed (401) - user probably logged out');
            } else {
                console.error('Failed to fetch cart:', error);
            }
            setCart({ items: [], totalPrice: 0 } as any);
        } finally {
            setIsLoading(false);
        }
    };

    const addToCart = async (product: ProductData, quantity: number) => {
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart');
            return;
        }

        try {
            const response = await cartApi.add(product._id, quantity);
            // unwrap wrapper { success, data: cart }
            const cartData = response.data?.data || response.data;
            if (cartData && Array.isArray(cartData.items)) {
                setCart(cartData);
            }
            toast.success(`${product.name} added to cart`);
        } catch (error: any) {
            toast.error(error.response?.data?.message || error.message || 'Failed to add to cart');
        }
    };

    const updateQuantity = async (productId: string, quantity: number) => {
        try {
            const response = await cartApi.update(productId, quantity);
            const cartData = response.data?.data || response.data;
            if (cartData && Array.isArray(cartData.items)) {
                setCart(cartData);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || error.message || 'Failed to update quantity');
        }
    };

    const removeFromCart = async (productId: string) => {
        try {
            const response = await cartApi.remove(productId);
            const cartData = response.data?.data || response.data;
            if (cartData && Array.isArray(cartData.items)) {
                setCart(cartData);
            }
            toast.success('Item removed from cart');
        } catch (error: any) {
            toast.error(error.response?.data?.message || error.message || 'Failed to remove from cart');
        }
    };

    const clearCart = () => {
        setCart(null);
    };

    const totalItems = (cart && cart.items && Array.isArray(cart.items))
        ? cart.items.reduce((total: number, item: any) => total + (item.quantity || 0), 0)
        : 0;

    return (
        <CartContext.Provider
            value={{
                cart,
                isLoading,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart,
                totalItems,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
