'use client'

import { useState } from 'react'
import Link from 'next/link'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getBrands } from '@/api/services'
import Pagination from '@/components/Pagination'
import { ErrorBox, Spinner } from '@/components/Loader'

export default function Brands() {
  const [page, setPage] = useState(1)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['brands', page],
    queryFn: () => getBrands({ page, limit: 20 }),
    placeholderData: keepPreviousData,
  })

  const brands = data?.data || []

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">All brands</h1>
      <p className="text-gray-500 mt-1">Choose a brand to see all of its products</p>

      {isLoading && <Spinner />}
      {isError && <ErrorBox onRetry={refetch} />}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mt-6">
        {brands.map((brand) => (
          <Link
            key={brand._id}
            href={`/brands/${brand._id}`}
            className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-main transition-all"
          >
            <div className="p-6 flex items-center justify-center h-40">
              <img src={brand.image} alt={brand.name} loading="lazy" className="max-h-full object-contain" />
            </div>
            <p className="text-center font-medium py-3 border-t border-gray-100">{brand.name}</p>
          </Link>
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={data?.metadata?.numberOfPages}
        onChange={(newPage) => {
          setPage(newPage)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </div>
  )
}
