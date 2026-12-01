'use client'

import Link from 'next/link'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { FiPlus } from 'react-icons/fi'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { formatPrice, shortTitle } from '@/utils/helpers'
import Stars from './Stars'
import type { Product } from '@/types'

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, addingId } = useCart()
  const { has, toggle, busyId } = useWishlist()

  const inWishlist = has(product._id)
  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price

  return (
    <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      <div className="relative">
        <Link href={`/products/${product._id}`}>
          <img
            src={product.imageCover}
            alt={product.title}
            loading="lazy"
            className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </Link>
        <button
          onClick={() => toggle(product._id)}
          disabled={busyId === product._id}
          className="absolute top-2 right-2 bg-white/90 rounded-full p-2 shadow text-lg cursor-pointer disabled:opacity-60"
          aria-label="Toggle wishlist"
        >
          {inWishlist ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-500" />}
        </button>
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-medium px-2 py-0.5 rounded">
            Sale
          </span>
        )}
      </div>

      <div className="p-3 flex flex-col flex-1">
        <p className="text-xs text-main font-medium">{product.category?.name}</p>
        <Link href={`/products/${product._id}`} className="font-medium text-gray-800 mt-1 hover:text-main">
          {shortTitle(product.title)}
        </Link>

        <div className="flex items-center justify-between mt-2">
          <div className="text-sm">
            {hasDiscount ? (
              <>
                <span className="font-semibold text-gray-900">{formatPrice(product.priceAfterDiscount)}</span>
                <span className="ml-2 text-gray-400 line-through text-xs">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="font-semibold text-gray-900">{formatPrice(product.price)}</span>
            )}
          </div>
          <Stars rating={product.ratingsAverage} />
        </div>

        <button
          onClick={() => addItem(product._id)}
          disabled={addingId === product._id}
          className="btn-main mt-3 w-full flex items-center justify-center gap-1 text-sm !py-2"
        >
          <FiPlus />
          {addingId === product._id ? 'Adding...' : 'Add to cart'}
        </button>
      </div>
    </div>
  )
}
