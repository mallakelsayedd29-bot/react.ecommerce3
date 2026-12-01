'use client'

import Link from 'next/link'
import { FiShoppingCart, FiTrash2 } from 'react-icons/fi'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { formatPrice } from '@/utils/helpers'
import { EmptyState, Spinner } from '@/components/Loader'

export default function Wishlist() {
  const { items, isLoading, remove, busyId } = useWishlist()
  const { addItem, addingId } = useCart()

  if (isLoading) return <Spinner />

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState title="Your wishlist is empty" text="Tap the heart on any product to save it here.">
          <Link href="/products" className="btn-main inline-block">
            Browse products
          </Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">
        My wishlist <span className="text-lg text-gray-400 font-normal">({items.length})</span>
      </h1>

      <div className="space-y-3 mt-6">
        {items.map((product) => (
          <div
            key={product._id}
            className={`bg-white rounded-xl border border-gray-100 p-3 sm:p-4 flex gap-4 items-center ${
              busyId === product._id ? 'opacity-60' : ''
            }`}
          >
            <Link href={`/products/${product._id}`} className="shrink-0">
              <img src={product.imageCover} alt={product.title} className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg" />
            </Link>

            <div className="flex-1 min-w-0">
              <Link href={`/products/${product._id}`} className="font-medium text-gray-800 hover:text-main line-clamp-2">
                {product.title}
              </Link>
              <p className="font-semibold text-gray-900 mt-1">
                {formatPrice(product.priceAfterDiscount || product.price)}
              </p>
              <button
                onClick={() => remove(product._id)}
                disabled={busyId === product._id}
                className="flex items-center gap-1 text-sm text-red-500 hover:underline mt-2 cursor-pointer"
              >
                <FiTrash2 size={14} /> Remove
              </button>
            </div>

            <button
              onClick={() => addItem(product._id)}
              disabled={addingId === product._id}
              className="btn-main flex items-center gap-2 text-sm shrink-0"
            >
              <FiShoppingCart />
              <span className="hidden sm:inline">{addingId === product._id ? 'Adding...' : 'Add to cart'}</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
