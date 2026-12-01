import Link from 'next/link'

interface SectionTitleProps {
  title: string
  linkTo?: string
  linkText?: string
}

export default function SectionTitle({ title, linkTo, linkText = 'View all' }: SectionTitleProps) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 border-l-4 border-main pl-3">{title}</h2>
      {linkTo && (
        <Link href={linkTo} className="text-sm font-medium text-main hover:underline">
          {linkText}
        </Link>
      )}
    </div>
  )
}
