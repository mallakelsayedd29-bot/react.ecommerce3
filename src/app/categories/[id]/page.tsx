'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { getCategory, getProducts, getSubcategoriesOfCategory } from '@/api/services'
import ProductCard from '@/components/ProductCard'
import SectionTitle from '@/components/SectionTitle'
import { EmptyState, ErrorBox, ProductSkeletons, Spinner } from '@/components/Loader'

export default function CategoryDetails() {
  const { id } = useParams<{ id: string }>()

  const categoryQuery = useQuery({ queryKey: ['category', id], queryFn: () => getCategory(id) })
  const subcategoriesQuery = useQuery({
    queryKey: ['subcategories', id],
    queryFn: () => getSubcategoriesOfCategory(id),
  })
  const productsQuery = useQuery({
    queryKey: ['category-products', id],
    queryFn: () => getProducts({ 'category[in]': id, limit: 40 }),
  })

  const category = categoryQuery.data?.data
  const subcategories = subcategoriesQuery.data?.data || []
  const products = productsQuery.data?.data || []

  if (categoryQuery.isLoading) return <Spinner />
  if (categoryQuery.isError || !category) {
    return <ErrorBox message="We could not load this category." onRetry={categoryQuery.refetch} />
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-5">
        <Link href="/categories" className="hover:text-main">Categories</Link> /{' '}
        <span className="text-gray-800">{category.name}</span>
      </nav>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden grid sm:grid-cols-[220px_1fr] items-center">
        <img src={category.image} alt={category.name} className="w-full h-48 sm:h-full object-cover" />
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-900">{category.name}</h1>
          <p className="text-gray-500 mt-1">
            {productsQuery.isSuccess ? `${products.length} product${products.length === 1 ? '' : 's'} in this category` : ' '}
          </p>
          {subcategories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {subcategories.map((sub) => (
                <span key={sub._id} className="bg-main-light text-main text-sm px-3 py-1 rounded-full">
                  {sub.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="mt-8">
        <SectionTitle title={`${category.name} products`} />
        {productsQuery.isLoading && <ProductSkeletons count={5} />}
        {productsQuery.isError && <ErrorBox onRetry={productsQuery.refetch} />}
        {productsQuery.isSuccess && products.length === 0 && (
          <EmptyState title="No products in this category yet" text="Take a look at the other categories.">
            <Link href="/categories" className="btn-main inline-block">
              Back to categories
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
