'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FiMapPin, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { addAddress, getAddresses, removeAddress, updateMe } from '@/api/services'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage, isEgyptPhone, isEmail } from '@/utils/helpers'
import FormInput from '@/components/FormInput'
import type { NewAddressBody, UpdateProfileBody } from '@/types'

const emptyAddress: NewAddressBody = { name: '', details: '', phone: '', city: '' }

export default function Account() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  /* ---- profile ---- */
  const [profile, setProfile] = useState({ name: user?.name || '', email: '', phone: '' })
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({})

  const profileMutation = useMutation({
    mutationFn: updateMe,
    onSuccess: () => toast.success('Your profile was updated'),
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const submitProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // only send the fields that were filled in
    const body: UpdateProfileBody = {}
    const newErrors: Record<string, string> = {}
    if (profile.name.trim()) body.name = profile.name.trim()
    if (profile.email) {
      if (isEmail(profile.email)) body.email = profile.email
      else newErrors.email = 'Enter a valid email'
    }
    if (profile.phone) {
      if (isEgyptPhone(profile.phone)) body.phone = profile.phone
      else newErrors.phone = 'Enter a valid Egyptian phone number'
    }
    setProfileErrors(newErrors)
    if (Object.keys(newErrors).length === 0 && Object.keys(body).length > 0) profileMutation.mutate(body)
  }

  /* ---- addresses ---- */
  const [address, setAddress] = useState(emptyAddress)
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({})

  const addressesQuery = useQuery({ queryKey: ['addresses'], queryFn: getAddresses })
  const addresses = addressesQuery.data?.data || []

  const addMutation = useMutation({
    mutationFn: addAddress,
    onSuccess: () => {
      toast.success('Address saved')
      setAddress(emptyAddress)
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const removeMutation = useMutation({
    mutationFn: removeAddress,
    onSuccess: () => {
      toast.success('Address removed')
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const submitAddress = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const newErrors: Record<string, string> = {}
    if (address.name.trim().length < 2) newErrors.name = 'Give this address a name (Home, Work...)'
    if (address.details.trim().length < 5) newErrors.details = 'Enter the address details'
    if (!isEgyptPhone(address.phone)) newErrors.phone = 'Enter a valid Egyptian phone number'
    if (address.city.trim().length < 2) newErrors.city = 'Enter the city'
    setAddressErrors(newErrors)
    if (Object.keys(newErrors).length === 0) addMutation.mutate(address)
  }

  const handleAddressChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value })
    setAddressErrors({ ...addressErrors, [e.target.name]: '' })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900">My account</h1>
      <p className="text-gray-500 mt-1">Manage your profile and saved addresses</p>

      <div className="grid md:grid-cols-2 gap-6 mt-6 items-start">
        {/* profile */}
        <section className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-semibold text-lg">Profile</h2>
          <p className="text-xs text-gray-400 mb-4">Leave a field empty if you do not want to change it.</p>
          <form onSubmit={submitProfile} className="space-y-4" noValidate>
            <FormInput label="Name" name="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            <FormInput label="New email" name="email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} error={profileErrors.email} />
            <FormInput label="New phone" name="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} error={profileErrors.phone} />
            <button type="submit" disabled={profileMutation.isPending} className="btn-main w-full">
              {profileMutation.isPending ? 'Saving...' : 'Save changes'}
            </button>
          </form>
          <Link href="/change-password" className="block text-center text-sm text-main hover:underline mt-4">
            Change my password
          </Link>
        </section>

        {/* addresses */}
        <section className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-semibold text-lg mb-4">Saved addresses</h2>
            {addressesQuery.isLoading && <p className="text-sm text-gray-400">Loading...</p>}
            {addressesQuery.isSuccess && addresses.length === 0 && (
              <p className="text-sm text-gray-400">You have no saved addresses yet.</p>
            )}
            <ul className="space-y-3">
              {addresses.map((item) => (
                <li key={item._id} className="flex items-start gap-3 border border-gray-100 rounded-lg p-3">
                  <FiMapPin className="text-main mt-1 shrink-0" />
                  <div className="flex-1 text-sm min-w-0">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-gray-500 break-words">{item.details}, {item.city}</p>
                    <p className="text-gray-400">{item.phone}</p>
                  </div>
                  <button
                    onClick={() => removeMutation.mutate(item._id)}
                    disabled={removeMutation.isPending && removeMutation.variables === item._id}
                    className="text-red-500 p-1 cursor-pointer disabled:opacity-50"
                    aria-label="Remove address"
                  >
                    <FiTrash2 />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-semibold text-lg mb-4">Add a new address</h2>
            <form onSubmit={submitAddress} className="space-y-4" noValidate>
              <FormInput label="Name" name="name" value={address.name} onChange={handleAddressChange} error={addressErrors.name} placeholder="Home" />
              <FormInput label="Details" name="details" value={address.details} onChange={handleAddressChange} error={addressErrors.details} placeholder="Street, building, apartment..." />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Phone" name="phone" type="tel" value={address.phone} onChange={handleAddressChange} error={addressErrors.phone} />
                <FormInput label="City" name="city" value={address.city} onChange={handleAddressChange} error={addressErrors.city} />
              </div>
              <button type="submit" disabled={addMutation.isPending} className="btn-main w-full">
                {addMutation.isPending ? 'Saving...' : 'Save address'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
