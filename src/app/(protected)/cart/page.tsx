'use client'

import Link from 'next/link'
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi'
import { useCart } from '@/context/CartContext'
import { formatPrice } from '@/utils/helpers'
import { EmptyState, Spinner } from '@/components/Loader'

export default function Cart() {
  const { items, total, count, isLoading, updateItem, removeItem, clearAll, updatingId, removingId, isClearing } =
    useCart()

  if (isLoading) return <Spinner />

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState title="Your cart is empty" text="Looks like you have not added anything yet.">
          <Link href="/products" className="btn-main inline-block">
            Start shopping
          </Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          Shopping cart <span className="text-lg text-gray-400 font-normal">({count} items)</span>
        </h1>
        <button
          onClick={clearAll}
          disabled={isClearing}
          className="text-sm text-red-500 hover:underline cursor-pointer disabled:opacity-50"
        >
          {isClearing ? 'Clearing...' : 'Clear cart'}
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 mt-6 items-start">
        <div className="space-y-3">
          {items.map((item) => {
            const product = item.product
            const busy = updatingId === product._id || removingId === product._id
            return (
              <div
                key={item._id}
                className={`bg-white rounded-xl border border-gray-100 p-3 sm:p-4 flex gap-4 transition-opacity ${
                  busy ? 'opacity-60' : ''
                }`}
              >
                <Link href={`/products/${product._id}`} className="shrink-0">
                  <img src={product.imageCover} alt={product.title} className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg" />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/products/${product._id}`} className="font-medium text-gray-800 hover:text-main line-clamp-2">
                        {product.title}
                      </Link>
                      <p className="text-xs text-gray-400 mt-0.5">{product.category?.name}</p>
                    </div>
                    <p className="font-semibold text-gray-900 whitespace-nowrap">{formatPrice(item.price)}</p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button
                        onClick={() => updateItem(product._id, item.count - 1)}
                        disabled={busy}
                        className="p-2 hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Decrease quantity"
                      >
                        <FiMinus size={14} />
                      </button>
                      <span className="w-10 text-center text-sm font-medium">{item.count}</span>
                      <button
                        onClick={() => updateItem(product._id, item.count + 1)}
                        disabled={busy}
                        className="p-2 hover:bg-gray-50 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Increase quantity"
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(product._id)}
                      disabled={busy}
                      className="flex items-center gap-1 text-sm text-red-500 hover:underline cursor-pointer disabled:cursor-not-allowed"
                    >
                      <FiTrash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <aside className="bg-white rounded-xl border border-gray-100 p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold text-lg">Order summary</h2>
          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Items ({count})</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-main">Free</span>
            </div>
          </div>
          <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t border-gray-100">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <Link href="/checkout" className="btn-main block text-center w-full mt-5">
            Proceed to checkout
          </Link>
          <Link href="/products" className="block text-center text-sm text-gray-500 hover:text-main mt-3">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  )
}
