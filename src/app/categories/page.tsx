'use client'

import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { getCategories } from '@/api/services'
import { ErrorBox, Spinner } from '@/components/Loader'

export default function Categories() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(),
  })

  const categories = data?.data || []

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">All categories</h1>
      <p className="text-gray-500 mt-1">Pick a category and start shopping</p>

      {isLoading && <Spinner />}
      {isError && <ErrorBox onRetry={refetch} />}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 mt-6">
        {categories.map((category) => (
          <Link
            key={category._id}
            href={`/categories/${category._id}`}
            className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="overflow-hidden">
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <p className="text-center font-semibold text-main py-3">{category.name}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
