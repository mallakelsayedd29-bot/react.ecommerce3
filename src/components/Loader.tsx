'use client'

import type { ReactNode } from 'react'

export function Spinner({ className = 'py-24' }: { className?: string }) {
  return (
    <div className={`flex justify-center ${className}`}>
      <div className="w-12 h-12 border-4 border-gray-200 border-t-main rounded-full animate-spin" />
    </div>
  )
}

export function ProductSkeletons({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="bg-white rounded-xl p-3 animate-pulse">
          <div className="bg-gray-200 rounded-lg aspect-square" />
          <div className="h-3 bg-gray-200 rounded mt-3 w-1/3" />
          <div className="h-4 bg-gray-200 rounded mt-2 w-3/4" />
          <div className="h-4 bg-gray-200 rounded mt-2 w-1/2" />
        </div>
      ))}
    </div>
  )
}

export function ErrorBox({
  message = 'Something went wrong while loading the data.',
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="text-center py-16">
      <p className="text-red-500 mb-4">{message}</p>
      {onRetry && (
        <button className="btn-main" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="text-center py-16 bg-white rounded-xl">
      <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
      {text && <p className="text-gray-500 mt-2">{text}</p>}
      <div className="mt-5">{children}</div>
    </div>
  )
}
