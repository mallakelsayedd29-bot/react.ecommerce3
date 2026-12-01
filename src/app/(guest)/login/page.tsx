'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Link from 'next/link'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { loginUser } from '@/api/services'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage, isEmail } from '@/utils/helpers'
import AuthCard from '@/components/AuthCard'
import FormInput from '@/components/FormInput'

export default function Login() {
  const { saveToken } = useAuth()

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (res) => {
      saveToken(res.token)
      toast.success('Welcome back!')
      // the guest layout sends the user to the page he came from (or home) once the token is saved
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!values.email) newErrors.email = 'Email is required'
    else if (!isEmail(values.email)) newErrors.email = 'Enter a valid email'
    if (!values.password) newErrors.password = 'Password is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (validate()) mutation.mutate(values)
  }

  return (
    <AuthCard
      title="Login"
      subtitle="Welcome back, please login to your account"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-main font-medium hover:underline">
            Register
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormInput
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <FormInput
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="Your password"
          autoComplete="current-password"
        />
        <div className="text-right">
          <Link href="/forgot-password" className="text-sm text-main hover:underline">
            Forgot your password?
          </Link>
        </div>
        <button type="submit" disabled={mutation.isPending} className="btn-main w-full">
          {mutation.isPending ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </AuthCard>
  )
}
