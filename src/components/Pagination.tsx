'use client'

import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

interface PaginationProps {
  page: number
  totalPages?: number
  onChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (!totalPages || totalPages <= 1) return null

  // show a small window of pages around the current one
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)
  const pages: number[] = []
  for (let i = start; i <= end; i++) pages.push(i)

  const buttonClass = (active: boolean) =>
    `w-9 h-9 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
      active ? 'bg-main text-white border-main' : 'bg-white text-gray-700 border-gray-200 hover:border-main'
    }`

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        className={`${buttonClass(false)} flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed`}
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <FiChevronLeft />
      </button>
      {pages.map((number) => (
        <button key={number} className={buttonClass(number === page)} onClick={() => onChange(number)}>
          {number}
        </button>
      ))}
      <button
        className={`${buttonClass(false)} flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed`}
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <FiChevronRight />
      </button>
    </div>
  )
}
