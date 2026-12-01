'use client'

import { useEffect, type ReactNode } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Spinner } from './Loader'

// pages that need a logged in user (cart, wishlist, orders ...)
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { token, isReady, loggedOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const mustLogin = isReady && !token

  useEffect(() => {
    if (!mustLogin) return
    // remember the page, so the user comes back to it after he logs in
    const target = loggedOut ? '/login' : `/login?redirect=${encodeURIComponent(pathname)}`
    router.replace(target)
  }, [mustLogin, loggedOut, pathname, router])

  // while the saved token is being read (or the redirect is happening) show the spinner
  if (!isReady || !token) return <Spinner />
  return <>{children}</>
}

// pages for guests only (login, register ...)
export function GuestRoute({ children }: { children: ReactNode }) {
  const { token, isReady } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  // after login the user goes back to the page that sent him to /login (only paths of this site are allowed)
  const redirect = searchParams.get('redirect')
  const target = redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/'

  const isLoggedIn = isReady && !!token

  useEffect(() => {
    if (isLoggedIn) router.replace(target)
  }, [isLoggedIn, target, router])

  if (!isReady || token) return <Spinner />
  return <>{children}</>
}
