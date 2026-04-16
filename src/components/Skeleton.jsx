export function Skeleton({ className = '' }) {
  return (
    <div
      className={`animate-pulse bg-[#E8E4DE] rounded-2xl ${className}`}
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-[#F1F0F5] rounded-2xl p-4 animate-pulse">
      <div className="h-4 bg-[#E0DDD8] rounded-full w-1/3 mb-3" />
      <div className="h-8 bg-[#E0DDD8] rounded-full w-1/2 mb-2" />
      <div className="h-3 bg-[#E0DDD8] rounded-full w-2/3" />
    </div>
  )
}
