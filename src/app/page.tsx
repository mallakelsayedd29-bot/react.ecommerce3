'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { FiHeadphones, FiRefreshCw, FiSearch, FiShield, FiTruck } from 'react-icons/fi'
import { getBrands, getCategories, getProducts } from '@/api/services'
import HeroSlider from '@/components/HeroSlider'
import ProductCard from '@/components/ProductCard'
import SectionTitle from '@/components/SectionTitle'
import { ErrorBox, ProductSkeletons } from '@/components/Loader'

const features = [
  { icon: FiTruck, title: 'Free delivery', text: 'On orders over 500 EGP' },
  { icon: FiRefreshCw, title: 'Easy returns', text: '14 days to change your mind' },
  { icon: FiShield, title: 'Secure payment', text: 'Pay online or cash' },
  { icon: FiHeadphones, title: '24/7 support', text: 'We are always here' },
]

export default function Home() {
  const router = useRouter()
  const [search, setSearch] = useState('')

  const products = useQuery({ queryKey: ['home-products'], queryFn: () => getProducts({ limit: 40 }) })
  const categories = useQuery({ queryKey: ['categories'], queryFn: () => getCategories() })
  const brands = useQuery({ queryKey: ['home-brands'], queryFn: () => getBrands({ limit: 12 }) })

  const allProducts = products.data?.data || []
  const heroImages = allProducts.slice(0, 9).map((product) => product.imageCover)
  const featured = allProducts.slice(0, 10)
  const topRated = [...allProducts].sort((a, b) => b.ratingsAverage - a.ratingsAverage).slice(0, 5)
  const bestSellers = [...allProducts].sort((a, b) => b.sold - a.sold).slice(0, 5)

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    router.push(`/products?keyword=${encodeURIComponent(search.trim())}`)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-12">
      {/* hero + search */}
      <div className="space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl mx-auto">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-main">
            Search
          </button>
        </form>
        <HeroSlider images={heroImages} />
      </div>

      {/* features */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="bg-white rounded-xl p-4 flex items-center gap-3 border border-gray-100">
            <span className="bg-main-light text-main p-3 rounded-full">
              <Icon size={20} />
            </span>
            <div>
              <h3 className="font-semibold text-sm text-gray-800">{title}</h3>
              <p className="text-xs text-gray-500">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* categories slider */}
      <section>
        <SectionTitle title="Shop by category" linkTo="/categories" />
        {categories.isLoading ? (
          <div className="h-40 bg-gray-200 rounded-xl animate-pulse" />
        ) : (
          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2">
            {(categories.data?.data || []).map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category._id}`}
                className="snap-start shrink-0 w-40 sm:w-48 bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
              >
                <img src={category.image} alt={category.name} className="w-full h-32 sm:h-40 object-cover" />
                <p className="text-center font-medium text-sm py-2 px-1 truncate">{category.name}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* featured products */}
      <section>
        <SectionTitle title="Featured products" linkTo="/products" />
        {products.isLoading && <ProductSkeletons count={10} />}
        {products.isError && <ErrorBox onRetry={products.refetch} />}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* promo banners */}
      <section className="grid md:grid-cols-2 gap-4">
        <Link href="/products?sort=-sold" className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 text-white p-8 hover:opacity-95">
          <p className="text-sm uppercase tracking-wide">Customer favourites</p>
          <h3 className="text-2xl font-bold mt-1">Our best sellers</h3>
          <span className="inline-block mt-4 bg-white text-orange-500 font-medium px-4 py-1.5 rounded-lg text-sm">Shop now</span>
        </Link>
        <Link href="/products?sort=price" className="rounded-2xl bg-gradient-to-r from-sky-600 to-cyan-400 text-white p-8 hover:opacity-95">
          <p className="text-sm uppercase tracking-wide">Save more</p>
          <h3 className="text-2xl font-bold mt-1">Lowest prices first</h3>
          <span className="inline-block mt-4 bg-white text-sky-600 font-medium px-4 py-1.5 rounded-lg text-sm">Browse deals</span>
        </Link>
      </section>

      {/* top rated */}
      {topRated.length > 0 && (
        <section>
          <SectionTitle title="Top rated" linkTo="/products?sort=-ratingsAverage" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {topRated.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* best sellers */}
      {bestSellers.length > 0 && (
        <section>
          <SectionTitle title="Best sellers" linkTo="/products?sort=-sold" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {bestSellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* brands */}
      <section>
        <SectionTitle title="Popular brands" linkTo="/brands" />
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {(brands.data?.data || []).map((brand) => (
            <Link
              key={brand._id}
              href={`/brands/${brand._id}`}
              className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-center hover:shadow-md transition-shadow"
            >
              <img src={brand.image} alt={brand.name} loading="lazy" className="h-16 object-contain" />
            </Link>
          ))}
        </div>
      </section>

      {/* newsletter */}
      <section className="bg-main-light rounded-2xl p-8 text-center">
        <h3 className="text-2xl font-bold text-gray-900">Get the freshest deals first</h3>
        <p className="text-gray-600 mt-1">Subscribe to our newsletter and never miss an offer.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.currentTarget.reset()
          }}
          className="flex gap-2 max-w-md mx-auto mt-5"
        >
          <input type="email" required placeholder="Your email" className="input-field flex-1" />
          <button type="submit" className="btn-main">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  )
}
