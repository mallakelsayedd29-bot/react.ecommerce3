import type { ReactNode } from 'react'
import { GuestRoute } from '@/components/ProtectedRoute'

// login, register and forgot-password are only for visitors who are not logged in
export default function GuestLayout({ children }: { children: ReactNode }) {
  return <GuestRoute>{children}</GuestRoute>
}
