'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { registerUser } from '@/api/services'
import { getErrorMessage, isEgyptPhone, isEmail } from '@/utils/helpers'
import AuthCard from '@/components/AuthCard'
import FormInput from '@/components/FormInput'

const emptyForm = { name: '', email: '', phone: '', password: '', rePassword: '' }

export default function Register() {
  const router = useRouter()
  const [values, setValues] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: () => {
      toast.success('Account created, you can login now')
      router.push('/login')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (values.name.trim().length < 3) newErrors.name = 'Name must be at least 3 characters'
    if (!isEmail(values.email)) newErrors.email = 'Enter a valid email'
    if (!isEgyptPhone(values.phone)) newErrors.phone = 'Enter a valid Egyptian phone number'
    if (values.password.length < 6) newErrors.password = 'Password must be at least 6 characters'
    if (values.rePassword !== values.password) newErrors.rePassword = 'Passwords do not match'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (validate()) mutation.mutate(values)
  }

  return (
    <AuthCard
      title="Create account"
      subtitle="Join FreshCart and start shopping"
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="text-main font-medium hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormInput label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} placeholder="Your full name" autoComplete="name" />
        <FormInput label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} placeholder="you@example.com" autoComplete="email" />
        <FormInput label="Phone" name="phone" type="tel" value={values.phone} onChange={handleChange} error={errors.phone} placeholder="01012345678" autoComplete="tel" />
        <FormInput label="Password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} placeholder="At least 6 characters" autoComplete="new-password" />
        <FormInput label="Confirm password" name="rePassword" type="password" value={values.rePassword} onChange={handleChange} error={errors.rePassword} placeholder="Repeat your password" autoComplete="new-password" />
        <button type="submit" disabled={mutation.isPending} className="btn-main w-full">
          {mutation.isPending ? 'Creating account...' : 'Register'}
        </button>
      </form>
    </AuthCard>
  )
}
