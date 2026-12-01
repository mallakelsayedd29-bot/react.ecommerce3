'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  FiChevronDown,
  FiHeart,
  FiLock,
  FiLogOut,
  FiMenu,
  FiShoppingCart,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { useWishlist } from '@/context/WishlistContext'

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/brands', label: 'Brands' },
]

const privateLinks = [
  { to: '/cart', label: 'Cart' },
  { to: '/wishlist', label: 'Wishlist' },
  { to: '/orders', label: 'Orders' },
]

const linkClass = (isActive: boolean) =>
  `px-2 py-1 text-sm font-medium transition-colors ${
    isActive ? 'text-main' : 'text-gray-600 hover:text-main'
  }`

// link that is highlighted when its page is open (same idea as NavLink in react-router)
function NavLink({
  href,
  end,
  onClick,
  children,
}: {
  href: string
  end?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  const pathname = usePathname()
  const isActive = end ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link href={href} onClick={onClick} className={linkClass(isActive)}>
      {children}
    </Link>
  )
}

export default function Navbar() {
  const { token, user, logout } = useAuth()
  const { count: cartCount } = useCart()
  const { count: wishlistCount } = useWishlist()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const links = token ? [...publicLinks, ...privateLinks] : publicLinks

  const handleLogout = () => {
    logout()
    setAccountOpen(false)
    setMenuOpen(false)
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <span className="bg-main text-white rounded-lg p-1.5">
            <FiShoppingCart size={18} />
          </span>
          Fresh<span className="text-main">Cart</span>
        </Link>

        {/* desktop links */}
        <ul className="hidden lg:flex items-center gap-4">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink href={link.to} end={link.to === '/'}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {token && (
            <>
              <Link href="/wishlist" className="relative p-2 text-gray-600 hover:text-main" aria-label="Wishlist">
                <FiHeart size={20} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
              <Link href="/cart" className="relative p-2 text-gray-600 hover:text-main" aria-label="Cart">
                <FiShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-main text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* account dropdown */}
              <div className="relative hidden lg:block">
                <button
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-main cursor-pointer"
                >
                  <FiUser size={18} />
                  <span className="max-w-24 truncate">{user?.name?.split(' ')[0] || 'Account'}</span>
                  <FiChevronDown size={14} />
                </button>
                {accountOpen && (
                  <>
                    <div className="fixed inset-0" onClick={() => setAccountOpen(false)} />
                    <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-100 rounded-lg shadow-lg py-1 text-sm">
                      <Link
                        href="/account"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                      >
                        <FiUser size={15} /> My account
                      </Link>
                      <Link
                        href="/change-password"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50"
                      >
                        <FiLock size={15} /> Change password
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-left text-red-600 hover:bg-gray-50 cursor-pointer"
                      >
                        <FiLogOut size={15} /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}

          {!token && (
            <div className="hidden lg:flex items-center gap-3 text-sm font-medium">
              <Link href="/login" className="text-gray-700 hover:text-main">
                Login
              </Link>
              <Link href="/register" className="btn-main !py-1.5 !px-4">
                Register
              </Link>
            </div>
          )}

          <button
            className="lg:hidden p-2 text-gray-700 cursor-pointer"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </nav>

      {/* mobile menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              href={link.to}
              end={link.to === '/'}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          {token ? (
            <>
              <NavLink href="/account" onClick={() => setMenuOpen(false)}>
                My account
              </NavLink>
              <NavLink href="/change-password" onClick={() => setMenuOpen(false)}>
                Change password
              </NavLink>
              <button onClick={handleLogout} className="px-2 py-1 text-sm font-medium text-left text-red-600 cursor-pointer">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink href="/login" onClick={() => setMenuOpen(false)}>
                Login
              </NavLink>
              <NavLink href="/register" onClick={() => setMenuOpen(false)}>
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  )
}
