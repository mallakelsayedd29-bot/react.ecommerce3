import Link from 'next/link'
import { FiShoppingCart } from 'react-icons/fi'
import { FaCcMastercard, FaCcVisa, FaMoneyBillWave } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-white">
            <span className="bg-main text-white rounded-lg p-1.5">
              <FiShoppingCart size={18} />
            </span>
            FreshCart
          </Link>
          <p className="mt-3 text-sm text-gray-400">
            Everything you need in one place. Fresh deals, fast delivery and secure payment.
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-main" href="/products">All products</Link></li>
            <li><Link className="hover:text-main" href="/categories">Categories</Link></li>
            <li><Link className="hover:text-main" href="/brands">Brands</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">My account</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-main" href="/cart">Cart</Link></li>
            <li><Link className="hover:text-main" href="/wishlist">Wishlist</Link></li>
            <li><Link className="hover:text-main" href="/orders">Orders</Link></li>
            <li><Link className="hover:text-main" href="/account">Profile & addresses</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-3">Payment methods</h4>
          <div className="flex items-center gap-3 text-3xl text-gray-400">
            <FaCcVisa />
            <FaCcMastercard />
            <FaMoneyBillWave />
          </div>
          <p className="mt-3 text-sm text-gray-400">Pay online or cash on delivery.</p>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-sm text-gray-500">
        © FreshCart. All rights reserved.
      </div>
    </footer>
  )
}
