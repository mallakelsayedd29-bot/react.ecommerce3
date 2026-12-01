'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { addToCart, clearCart, getCart, removeCartItem, updateCartItem } from '@/api/services'
import { getErrorMessage } from '@/utils/helpers'
import type { CartItem } from '@/types'
import { useAuth } from './AuthContext'

interface CartContextValue {
  isLoading: boolean
  items: CartItem[]
  cartId: string | undefined
  count: number
  total: number
  addItem: (productId: string) => void
  updateItem: (productId: string, count: number) => void
  removeItem: (productId: string) => void
  clearAll: () => void
  addingId: string | null
  updatingId: string | null
  removingId: string | null
  isClearing: boolean
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: ['cart', token],
    queryFn: getCart,
    enabled: !!token,
  })

  const refreshCart = () => queryClient.invalidateQueries({ queryKey: ['cart'] })
  const onError = (error: unknown) => toast.error(getErrorMessage(error))

  const addMutation = useMutation({
    mutationFn: addToCart,
    onSuccess: (res) => {
      toast.success(res.message || 'Product added successfully to your cart')
      refreshCart()
    },
    onError,
  })

  const updateMutation = useMutation({
    mutationFn: updateCartItem,
    onSuccess: () => refreshCart(),
    onError,
  })

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      toast.success('Product removed from your cart')
      refreshCart()
    },
    onError,
  })

  const clearMutation = useMutation({
    mutationFn: clearCart,
    onSuccess: () => {
      toast.success('Your cart is empty now')
      refreshCart()
    },
    onError,
  })

  // guests are sent to the login page
  const requireLogin = () => {
    if (token) return false
    toast.error('Please login first')
    router.push('/login')
    return true
  }

  const addItem = (productId: string) => {
    if (requireLogin()) return
    addMutation.mutate(productId)
  }

  const updateItem = (productId: string, count: number) => {
    if (count < 1) return removeMutation.mutate(productId)
    updateMutation.mutate({ productId, count })
  }

  const removeItem = (productId: string) => removeMutation.mutate(productId)
  const clearAll = () => clearMutation.mutate()

  const cart = data?.data
  const value: CartContextValue = {
    isLoading,
    items: cart?.products || [],
    cartId: data?.cartId || cart?._id,
    count: data?.numOfCartItems || 0,
    total: cart?.totalCartPrice || 0,
    addItem,
    updateItem,
    removeItem,
    clearAll,
    addingId: addMutation.isPending ? addMutation.variables : null,
    updatingId: updateMutation.isPending ? updateMutation.variables.productId : null,
    removingId: removeMutation.isPending ? removeMutation.variables : null,
    isClearing: clearMutation.isPending,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>')
  return context
}
