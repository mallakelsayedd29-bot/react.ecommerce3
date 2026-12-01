'use client'

import { Suspense, useEffect, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import Navbar from './Navbar'
import Footer from './Footer'
import { Spinner } from './Loader'

// the page frame: navbar + page + footer
export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  // go back to the top of the page on every route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {/* pages that read the url query (products, login ...) need a Suspense boundary in Next.js */}
        <Suspense fallback={<Spinner />}>{children}</Suspense>
      </main>
      <Footer />
    </div>
  )
}
