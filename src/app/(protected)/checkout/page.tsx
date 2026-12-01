'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createCashOrder, createCheckoutSession, getAddresses } from '@/api/services'
import { useCart } from '@/context/CartContext'
import { formatPrice, getErrorMessage, isEgyptPhone } from '@/utils/helpers'
import FormInput from '@/components/FormInput'
import { Spinner } from '@/components/Loader'
import type { CheckoutBody, ShippingAddress } from '@/types'

const emptyAddress: ShippingAddress = { details: '', phone: '', city: '' }

export default function Checkout() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { items, cartId, total, isLoading } = useCart()

  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'online'>('cash')
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [address, setAddress] = useState(emptyAddress)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // saved addresses (from the account page) can be used to fill the form
  const addressesQuery = useQuery({ queryKey: ['addresses'], queryFn: getAddresses })
  const savedAddresses = addressesQuery.data?.data || []

  const cashMutation = useMutation({
    mutationFn: ({ cartId, body }: { cartId: string; body: CheckoutBody }) => createCashOrder(cartId, body),
    onSuccess: () => {
      toast.success('Your order was placed successfully')
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      router.push('/orders')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const onlineMutation = useMutation({
    mutationFn: ({ cartId, body }: { cartId: string; body: CheckoutBody }) =>
      createCheckoutSession(cartId, window.location.origin, body),
    onSuccess: (res) => {
      const url = res?.session?.url
      if (!url) return toast.error('Could not start the online payment')
      // go to the stripe payment page
      window.location.href = url
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const isSubmitting = cashMutation.isPending || onlineMutation.isPending

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
    setSelectedAddressId('')
  }

  const handleSelectSaved = (id: string) => {
    setSelectedAddressId(id)
    const saved = savedAddresses.find((item) => item._id === id)
    if (saved) {
      setAddress({ details: saved.details, phone: saved.phone, city: saved.city })
      setErrors({})
    }
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (address.details.trim().length < 5) newErrors.details = 'Enter your full address details'
    if (!isEgyptPhone(address.phone)) newErrors.phone = 'Enter a valid Egyptian phone number'
    if (address.city.trim().length < 2) newErrors.city = 'Enter your city'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate() || !cartId) return
    const body: CheckoutBody = { shippingAddress: address }
    if (paymentMethod === 'cash') cashMutation.mutate({ cartId, body })
    else onlineMutation.mutate({ cartId, body })
  }

  if (isLoading) return <Spinner />

  if (items.length === 0 || !cartId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Nothing to checkout</h1>
        <p className="text-gray-500 mt-2">Add some products to your cart first.</p>
        <Link href="/products" className="btn-main inline-block mt-5">
          Browse products
        </Link>
      </div>
    )
  }

  const paymentOptions: { value: 'cash' | 'online'; title: string; text: string }[] = [
    { value: 'cash', title: 'Cash on delivery', text: 'Pay when your order arrives' },
    { value: 'online', title: 'Pay online', text: 'Secure card payment with Stripe' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-[1fr_340px] gap-6 mt-6 items-start">
        <div className="space-y-6">
          {/* shipping address */}
          <section className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-semibold text-lg mb-4">Shipping address</h2>

            {savedAddresses.length > 0 && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Use a saved address</label>
                <select
                  className="input-field"
                  value={selectedAddressId}
                  onChange={(e) => handleSelectSaved(e.target.value)}
                >
                  <option value="">Enter a new address</option>
                  {savedAddresses.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name} - {item.city}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-4">
              <FormInput label="Address details" name="details" value={address.details} onChange={handleChange} error={errors.details} placeholder="Street, building, apartment..." />
              <div className="grid sm:grid-cols-2 gap-4">
                <FormInput label="Phone" name="phone" type="tel" value={address.phone} onChange={handleChange} error={errors.phone} placeholder="01012345678" />
                <FormInput label="City" name="city" value={address.city} onChange={handleChange} error={errors.city} placeholder="Cairo" />
              </div>
            </div>
          </section>

          {/* payment */}
          <section className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-semibold text-lg mb-4">Payment method</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {paymentOptions.map((option) => (
                <label
                  key={option.value}
                  className={`border rounded-xl p-4 cursor-pointer flex gap-3 items-start transition-colors ${
                    paymentMethod === option.value ? 'border-main bg-main-light' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={paymentMethod === option.value}
                    onChange={() => setPaymentMethod(option.value)}
                    className="mt-1 accent-green-600"
                  />
                  <div>
                    <p className="font-medium">{option.title}</p>
                    <p className="text-sm text-gray-500">{option.text}</p>
                  </div>
                </label>
              ))}
            </div>
          </section>
        </div>

        {/* summary */}
        <aside className="bg-white rounded-xl border border-gray-100 p-5 lg:sticky lg:top-20">
          <h2 className="font-semibold text-lg">Order summary</h2>
          <ul className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item._id} className="flex gap-3 items-center text-sm">
                <img src={item.product.imageCover} alt="" className="w-12 h-12 rounded-md object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="truncate">{item.product.title}</p>
                  <p className="text-gray-400">Qty: {item.count}</p>
                </div>
                <span className="font-medium">{formatPrice(item.price * item.count)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t border-gray-100">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button type="submit" disabled={isSubmitting} className="btn-main w-full mt-5">
            {isSubmitting ? 'Please wait...' : paymentMethod === 'cash' ? 'Place order' : 'Pay now'}
          </button>
          <Link href="/cart" className="block text-center text-sm text-gray-500 hover:text-main mt-3">
            Back to cart
          </Link>
        </aside>
      </form>
    </div>
  )
}
