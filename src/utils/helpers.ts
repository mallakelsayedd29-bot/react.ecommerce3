import axios from 'axios'

interface ApiErrorBody {
  errors?: { msg?: string }
  message?: string
}

// get a readable message out of an axios error
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const data = error.response?.data
    if (data?.errors?.msg) return data.errors.msg
    if (data?.message) return data.message
  }
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong, please try again'
}

export function formatPrice(price = 0): string {
  return `${Number(price).toLocaleString('en-US')} EGP`
}

export function formatDate(dateString?: string): string {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// shorten long product titles for the cards
export function shortTitle(title = '', words = 3): string {
  return title.split(' ').slice(0, words).join(' ')
}

export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
// egyptian mobile numbers
export const isEgyptPhone = (value: string): boolean => /^01[0125][0-9]{8}$/.test(value)
