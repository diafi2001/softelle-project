function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] rounded-[1.75rem] bg-ivory-deep" />
      <div className="flex flex-col gap-2 px-1 pt-4">
        <div className="h-2.5 w-1/3 rounded-full bg-ivory-deep" />
        <div className="h-4 w-3/4 rounded-full bg-ivory-deep" />
        <div className="h-3 w-1/4 rounded-full bg-ivory-deep" />
      </div>
    </div>
  )
}

export default SkeletonCard
