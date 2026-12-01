import { FaStar } from 'react-icons/fa'

export default function Stars({ rating = 0, count }: { rating?: number; count?: number }) {
  return (
    <div className="flex items-center gap-1 text-sm text-gray-600">
      <FaStar className="text-yellow-400" />
      <span>{Number(rating).toFixed(1)}</span>
      {count !== undefined && <span className="text-gray-400">({count})</span>}
    </div>
  )
}
