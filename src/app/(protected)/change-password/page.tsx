'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { changePassword } from '@/api/services'
import { useAuth } from '@/context/AuthContext'
import { getErrorMessage } from '@/utils/helpers'
import AuthCard from '@/components/AuthCard'
import FormInput from '@/components/FormInput'

const emptyForm = { currentPassword: '', password: '', rePassword: '' }

export default function ChangePassword() {
  const { saveToken } = useAuth()
  const [values, setValues] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (res) => {
      // the API gives us a new token after the password changes
      if (res.token) saveToken(res.token)
      toast.success('Your password was changed successfully')
      setValues(emptyForm)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!values.currentPassword) newErrors.currentPassword = 'Enter your current password'
    if (values.password.length < 6) newErrors.password = 'Password must be at least 6 characters'
    else if (values.password === values.currentPassword) newErrors.password = 'New password must be different'
    if (values.rePassword !== values.password) newErrors.rePassword = 'Passwords do not match'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (validate()) mutation.mutate(values)
  }

  return (
    <AuthCard title="Change password" subtitle="Keep your account safe with a strong password">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormInput label="Current password" name="currentPassword" type="password" value={values.currentPassword} onChange={handleChange} error={errors.currentPassword} autoComplete="current-password" />
        <FormInput label="New password" name="password" type="password" value={values.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
        <FormInput label="Confirm new password" name="rePassword" type="password" value={values.rePassword} onChange={handleChange} error={errors.rePassword} autoComplete="new-password" />
        <button type="submit" disabled={mutation.isPending} className="btn-main w-full">
          {mutation.isPending ? 'Saving...' : 'Change password'}
        </button>
      </form>
    </AuthCard>
  )
}
