'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { getBrand, getProducts } from '@/api/services'
import ProductCard from '@/components/ProductCard'
import { EmptyState, ErrorBox, ProductSkeletons, Spinner } from '@/components/Loader'

export default function BrandDetails() {
  const { id } = useParams<{ id: string }>()

  const brandQuery = useQuery({ queryKey: ['brand', id], queryFn: () => getBrand(id) })
  const productsQuery = useQuery({
    queryKey: ['brand-products', id],
    queryFn: () => getProducts({ brand: id, limit: 40 }),
  })

  const brand = brandQuery.data?.data
  const products = productsQuery.data?.data || []

  if (brandQuery.isLoading) return <Spinner />
  if (brandQuery.isError || !brand) {
    return <ErrorBox message="We could not load this brand." onRetry={brandQuery.refetch} />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-5">
        <Link href="/brands" className="hover:text-main">Brands</Link> / <span className="text-gray-800">{brand.name}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col sm:flex-row items-center gap-6">
        <img src={brand.image} alt={brand.name} className="w-40 h-28 object-contain" />
        <div className="text-center sm:text-left">
          <h1 className="text-3xl font-bold text-gray-900">{brand.name}</h1>
          <p className="text-gray-500 mt-1">
            {productsQuery.isSuccess ? `${products.length} product${products.length === 1 ? '' : 's'} available` : ' '}
          </p>
        </div>
      </div>

      <section className="mt-8">
        {productsQuery.isLoading && <ProductSkeletons count={5} />}
        {productsQuery.isError && <ErrorBox onRetry={productsQuery.refetch} />}
        {productsQuery.isSuccess && products.length === 0 && (
          <EmptyState title="No products for this brand yet" text="Check the other brands, there is a lot to see.">
            <Link href="/brands" className="btn-main inline-block">
              Back to brands
            </Link>
          </EmptyState>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
