import type { ReactNode } from 'react'
import { ProtectedRoute } from '@/components/ProtectedRoute'

// cart, wishlist, checkout, orders, account and change-password need a logged in user
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}
