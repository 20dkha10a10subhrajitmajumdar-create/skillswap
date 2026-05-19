import { Star } from 'lucide-react';

export default function StarRating({ rating, max = 5, size = 16, showValue = true }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
        />
      ))}
      {showValue && <span className="text-sm font-semibold text-[#1a2340] ml-1">{rating}</span>}
    </div>
  );
}
