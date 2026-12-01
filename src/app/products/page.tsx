'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { FiSearch } from 'react-icons/fi'
import { getBrands, getCategories, getProducts, type QueryParams } from '@/api/services'
import ProductCard from '@/components/ProductCard'
import Pagination from '@/components/Pagination'
import { EmptyState, ErrorBox, ProductSkeletons } from '@/components/Loader'

const LIMIT = 12

const sortOptions = [
  { value: '', label: 'Default' },
  { value: '-sold', label: 'Best selling' },
  { value: '-ratingsAverage', label: 'Top rated' },
  { value: 'price', label: 'Price: low to high' },
  { value: '-price', label: 'Price: high to low' },
]

export default function Products() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const page = Number(params.get('page') || 1)
  const keyword = params.get('keyword') || ''
  const sort = params.get('sort') || ''
  const category = params.get('category') || ''
  const brand = params.get('brand') || ''
  const minPrice = params.get('min') || ''
  const maxPrice = params.get('max') || ''

  const [searchText, setSearchText] = useState(keyword)
  const [prices, setPrices] = useState({ min: minPrice, max: maxPrice })

  // every filter lives in the url, so the page can be shared and the back button works
  const goTo = (next: URLSearchParams) => {
    const query = next.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const updateParams = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params.toString())
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })
    if (!('page' in changes)) next.delete('page')
    goTo(next)
  }

  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: () => getCategories() })
  const brandsQuery = useQuery({ queryKey: ['all-brands'], queryFn: () => getBrands({ limit: 100 }) })

  const queryParams: QueryParams = { page, limit: LIMIT }
  if (keyword) queryParams.keyword = keyword
  if (sort) queryParams.sort = sort
  if (category) queryParams['category[in]'] = category
  if (brand) queryParams.brand = brand
  if (minPrice) queryParams['price[gte]'] = minPrice
  if (maxPrice) queryParams['price[lte]'] = maxPrice

  const { data, isLoading, isError, refetch, isPlaceholderData } = useQuery({
    queryKey: ['products', queryParams],
    queryFn: () => getProducts(queryParams),
    placeholderData: keepPreviousData,
  })

  const products = data?.data || []
  const totalPages = data?.metadata?.numberOfPages || 1

  const clearFilters = () => {
    setSearchText('')
    setPrices({ min: '', max: '' })
    router.push(pathname, { scroll: false })
  }

  const hasFilters = keyword || sort || category || brand || minPrice || maxPrice

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">All products</h1>
      <p className="text-gray-500 mt-1">Find exactly what you are looking for</p>

      <div className="grid lg:grid-cols-[250px_1fr] gap-6 mt-6">
        {/* filters */}
        <aside className="bg-white rounded-xl border border-gray-100 p-4 space-y-4 h-fit lg:sticky lg:top-20">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              updateParams({ keyword: searchText.trim() })
            }}
            className="relative"
          >
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products..."
              className="input-field pl-9"
            />
          </form>

          <div>
            <label className="block text-sm font-medium mb-1">Sort by</label>
            <select className="input-field" value={sort} onChange={(e) => updateParams({ sort: e.target.value })}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select className="input-field" value={category} onChange={(e) => updateParams({ category: e.target.value })}>
              <option value="">All categories</option>
              {(categoriesQuery.data?.data || []).map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Brand</label>
            <select className="input-field" value={brand} onChange={(e) => updateParams({ brand: e.target.value })}>
              <option value="">All brands</option>
              {(brandsQuery.data?.data || []).map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Price (EGP)</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min"
                className="input-field"
                value={prices.min}
                onChange={(e) => setPrices({ ...prices, min: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                className="input-field"
                value={prices.max}
                onChange={(e) => setPrices({ ...prices, max: e.target.value })}
              />
            </div>
            <button
              className="btn-main w-full mt-2 !py-1.5 text-sm"
              onClick={() => updateParams({ min: prices.min, max: prices.max })}
            >
              Apply price
            </button>
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="w-full text-sm text-red-500 hover:underline cursor-pointer">
              Clear all filters
            </button>
          )}
        </aside>

        {/* products grid */}
        <section>
          {isLoading && <ProductSkeletons count={LIMIT} />}
          {isError && <ErrorBox onRetry={refetch} />}

          {!isLoading && !isError && products.length === 0 && (
            <EmptyState title="No products found" text="Try changing the filters or the search words.">
              <button onClick={clearFilters} className="btn-main">
                Clear filters
              </button>
            </EmptyState>
          )}

          {products.length > 0 && (
            <>
              <p className="text-sm text-gray-500 mb-3">
                Showing {products.length} of {data?.results ? 'the' : ''} results
              </p>
              <div
                className={`grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity ${
                  isPlaceholderData ? 'opacity-50' : ''
                }`}
              >
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={(newPage) => {
                  updateParams({ page: String(newPage) })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
