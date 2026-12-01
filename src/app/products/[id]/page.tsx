'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { FaHeart, FaRegHeart } from 'react-icons/fa'
import { FiShoppingCart } from 'react-icons/fi'
import { getProduct, getProducts } from '@/api/services'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'
import { formatPrice } from '@/utils/helpers'
import ProductCard from '@/components/ProductCard'
import SectionTitle from '@/components/SectionTitle'
import Stars from '@/components/Stars'
import { ErrorBox, Spinner } from '@/components/Loader'

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const { items, addItem, addingId } = useCart()
  const { has, toggle, busyId } = useWishlist()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['product', id],
    queryFn: () => getProduct(id),
  })
  const product = data?.data

  // products from the same category
  const categoryId = product?.category?._id
  const related = useQuery({
    queryKey: ['related', categoryId],
    queryFn: () => getProducts({ 'category[in]': categoryId ?? '', limit: 10 }),
    enabled: !!categoryId,
  })
  const relatedProducts = (related.data?.data || []).filter((item) => item._id !== id).slice(0, 5)

  if (isLoading) return <Spinner />
  if (isError || !product) return <ErrorBox message="We could not load this product." onRetry={refetch} />

  const mainImage = selectedImage || product.imageCover
  const images = [product.imageCover, ...(product.images || [])]
  const hasDiscount = product.priceAfterDiscount && product.priceAfterDiscount < product.price
  const inCart = items.find((item) => item.product?._id === product._id)
  const inWishlist = has(product._id)

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-5">
        <Link href="/" className="hover:text-main">Home</Link> /{' '}
        <Link href="/products" className="hover:text-main">Products</Link> /{' '}
        <span className="text-gray-800">{product.title}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-8 grid md:grid-cols-2 gap-8">
        {/* gallery */}
        <div>
          <img src={mainImage} alt={product.title} className="w-full aspect-square object-cover rounded-xl" />
          {images.length > 1 && (
            <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar">
              {images.map((image) => (
                <button
                  key={image}
                  onClick={() => setSelectedImage(image)}
                  className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    mainImage === image ? 'border-main' : 'border-transparent'
                  }`}
                >
                  <img src={image} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* info */}
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.title}</h1>

          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
            <Stars rating={product.ratingsAverage} count={product.ratingsQuantity} />
            <span className="text-gray-500">{product.sold} sold</span>
            <span className="text-gray-500">{product.quantity} in stock</span>
          </div>

          <p className="text-gray-600 mt-4 leading-relaxed">{product.description}</p>

          <div className="flex flex-wrap gap-2 mt-4 text-sm">
            {product.category && (
              <Link href={`/categories/${product.category._id}`} className="bg-main-light text-main px-3 py-1 rounded-full hover:underline">
                {product.category.name}
              </Link>
            )}
            {product.subcategory?.[0] && (
              <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{product.subcategory[0].name}</span>
            )}
            {product.brand && (
              <Link href={`/brands/${product.brand._id}`} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full hover:underline">
                {product.brand.name}
              </Link>
            )}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">
              {formatPrice(hasDiscount ? product.priceAfterDiscount : product.price)}
            </span>
            {hasDiscount && <span className="text-gray-400 line-through">{formatPrice(product.price)}</span>}
          </div>

          {inCart && <p className="text-sm text-main mt-2">You have {inCart.count} of this product in your cart</p>}

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => addItem(product._id)}
              disabled={addingId === product._id}
              className="btn-main flex-1 flex items-center justify-center gap-2 !py-3"
            >
              <FiShoppingCart />
              {addingId === product._id ? 'Adding...' : 'Add to cart'}
            </button>
            <button
              onClick={() => toggle(product._id)}
              disabled={busyId === product._id}
              className="border border-gray-300 rounded-lg px-4 text-xl hover:border-red-400 cursor-pointer disabled:opacity-60"
              aria-label="Toggle wishlist"
            >
              {inWishlist ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-500" />}
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <SectionTitle title="You may also like" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
