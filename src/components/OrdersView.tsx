'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getUserOrders } from '@/api/services'
import { useAuth } from '@/context/AuthContext'
import { formatDate, formatPrice } from '@/utils/helpers'
import { EmptyState, ErrorBox, Spinner } from '@/components/Loader'

function Badge({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  return (
    <span
      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
        ok ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
      }`}
    >
      {ok ? yes : no}
    </span>
  )
}

export default function OrdersView() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['orders', userId],
    queryFn: () => getUserOrders(userId as string),
    enabled: !!userId,
  })

  // stripe sends the user back here after paying (success_url = origin + /orders)
  // the cart is cleared by the server, so we only refresh our data
  useEffect(() => {
    if (params.get('paid') === 'true') {
      toast.success('Payment completed')
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      router.replace(pathname, { scroll: false })
    }
  }, [params, queryClient, router, pathname])

  if (isLoading) return <Spinner />
  if (isError) return <ErrorBox onRetry={refetch} />

  // newest orders first
  const orders = [...(Array.isArray(data) ? data : data?.data || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  if (orders.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState title="No orders yet" text="When you place an order it will show up here.">
          <Link href="/products" className="btn-main inline-block">
            Start shopping
          </Link>
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">My orders</h1>

      <div className="space-y-5 mt-6">
        {orders.map((order) => (
          <article key={order._id} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <header className="bg-gray-50 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="font-semibold text-gray-800">Order #{order.id}</p>
                <p className="text-gray-500">{formatDate(order.createdAt)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-200 text-gray-700">
                  {order.paymentMethodType === 'card' ? 'Paid online' : 'Cash on delivery'}
                </span>
                <Badge ok={order.isPaid} yes="Paid" no="Not paid" />
                <Badge ok={order.isDelivered} yes="Delivered" no="On the way" />
              </div>
            </header>

            <div className="p-5">
              <ul className="divide-y divide-gray-100">
                {order.cartItems.map((item) => (
                  <li key={item._id} className="py-3 flex items-center gap-4">
                    <img src={item.product?.imageCover} alt={item.product?.title} className="w-16 h-16 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      {item.product?._id ? (
                        <Link href={`/products/${item.product._id}`} className="font-medium hover:text-main line-clamp-1">
                          {item.product.title}
                        </Link>
                      ) : (
                        <p className="font-medium">Product</p>
                      )}
                      <p className="text-sm text-gray-400">Qty: {item.count}</p>
                    </div>
                    <p className="font-medium text-sm">{formatPrice(item.price * item.count)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-end justify-between gap-3 text-sm">
                {order.shippingAddress && (
                  <p className="text-gray-500">
                    Shipping to: {order.shippingAddress.details}, {order.shippingAddress.city} ·{' '}
                    {order.shippingAddress.phone}
                  </p>
                )}
                <p className="text-lg font-bold">
                  Total: <span className="text-main">{formatPrice(order.totalOrderPrice)}</span>
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
