'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { addToWishlist, getWishlist, removeFromWishlist } from '@/api/services'
import { getErrorMessage } from '@/utils/helpers'
import type { Product } from '@/types'
import { useAuth } from './AuthContext'

interface WishlistContextValue {
  isLoading: boolean
  items: Product[]
  count: number
  has: (productId: string) => boolean
  add: (productId: string) => void
  remove: (productId: string) => void
  toggle: (productId: string) => void
  busyId: string | null
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist', token],
    queryFn: getWishlist,
    enabled: !!token,
  })

  const items = useMemo(() => data?.data || [], [data])
  const ids = useMemo(() => new Set(items.map((product) => product._id)), [items])

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['wishlist'] })
  const onError = (error: unknown) => toast.error(getErrorMessage(error))

  const addMutation = useMutation({
    mutationFn: addToWishlist,
    onSuccess: (res) => {
      toast.success(res.message || 'Product added to your wishlist')
      refresh()
    },
    onError,
  })

  const removeMutation = useMutation({
    mutationFn: removeFromWishlist,
    onSuccess: (res) => {
      toast.success(res.message || 'Product removed from your wishlist')
      refresh()
    },
    onError,
  })

  const has = (productId: string) => ids.has(productId)

  const add = (productId: string) => {
    if (!token) {
      toast.error('Please login first')
      router.push('/login')
      return
    }
    addMutation.mutate(productId)
  }

  const remove = (productId: string) => removeMutation.mutate(productId)

  // heart button: add if it isn't in the wishlist, remove if it is
  const toggle = (productId: string) => (has(productId) ? remove(productId) : add(productId))

  const value: WishlistContextValue = {
    isLoading,
    items,
    count: items.length,
    has,
    add,
    remove,
    toggle,
    busyId: addMutation.isPending
      ? addMutation.variables
      : removeMutation.isPending
        ? removeMutation.variables
        : null,
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext)
  if (!context) throw new Error('useWishlist must be used inside <WishlistProvider>')
  return context
}
