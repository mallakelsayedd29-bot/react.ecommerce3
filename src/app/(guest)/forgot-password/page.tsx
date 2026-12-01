'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { forgotPassword, resetPassword, verifyResetCode } from '@/api/services'
import { getErrorMessage, isEmail } from '@/utils/helpers'
import AuthCard from '@/components/AuthCard'
import FormInput from '@/components/FormInput'

// 3 steps: 1) send the email  2) enter the code  3) set the new password
export default function ForgotPassword() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')

  const onError = (err: unknown) => toast.error(getErrorMessage(err))

  const sendCode = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (res) => {
      toast.success(res.message || 'Reset code sent to your email')
      setStep(2)
    },
    onError,
  })

  const checkCode = useMutation({
    mutationFn: verifyResetCode,
    onSuccess: () => {
      toast.success('Code verified')
      setStep(3)
    },
    onError,
  })

  const changePassword = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      toast.success('Password changed, please login with the new password')
      router.push('/login')
    },
    onError,
  })

  const submitEmail = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isEmail(email)) return setError('Enter a valid email')
    setError('')
    sendCode.mutate(email)
  }

  const submitCode = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!code.trim()) return setError('Enter the code we sent to your email')
    setError('')
    checkCode.mutate(code.trim())
  }

  const submitPassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (newPassword.length < 6) return setError('Password must be at least 6 characters')
    setError('')
    changePassword.mutate({ email, newPassword })
  }

  const subtitles: Record<number, string> = {
    1: 'Enter your email and we will send you a reset code',
    2: `We sent a code to ${email}`,
    3: 'Choose a new password for your account',
  }

  return (
    <AuthCard
      title="Forgot password"
      subtitle={subtitles[step]}
      footer={
        <Link href="/login" className="text-main font-medium hover:underline">
          Back to login
        </Link>
      }
    >
      {/* step indicator */}
      <div className="flex items-center gap-2 mb-5">
        {[1, 2, 3].map((number) => (
          <div key={number} className={`h-1.5 flex-1 rounded-full ${number <= step ? 'bg-main' : 'bg-gray-200'}`} />
        ))}
      </div>

      {step === 1 && (
        <form onSubmit={submitEmail} className="space-y-4" noValidate>
          <FormInput
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            placeholder="you@example.com"
          />
          <button type="submit" disabled={sendCode.isPending} className="btn-main w-full">
            {sendCode.isPending ? 'Sending...' : 'Send code'}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submitCode} className="space-y-4" noValidate>
          <FormInput
            label="Reset code"
            name="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            error={error}
            placeholder="Enter the code"
          />
          <button type="submit" disabled={checkCode.isPending} className="btn-main w-full">
            {checkCode.isPending ? 'Verifying...' : 'Verify code'}
          </button>
          <button
            type="button"
            onClick={() => sendCode.mutate(email)}
            disabled={sendCode.isPending}
            className="w-full text-sm text-gray-500 hover:text-main cursor-pointer"
          >
            Didn&apos;t get the code? Send it again
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={submitPassword} className="space-y-4" noValidate>
          <FormInput
            label="New password"
            name="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={error}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
          <button type="submit" disabled={changePassword.isPending} className="btn-main w-full">
            {changePassword.isPending ? 'Saving...' : 'Reset password'}
          </button>
        </form>
      )}
    </AuthCard>
  )
}
