import { ShimmerBar, SkeletonCard, StatCardSkeleton } from "@/components/ui/SkeletonShimmer";

export default function ReportsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={160} h={22} />
          <ShimmerBar w={280} h={13} />
        </div>
        <ShimmerBar w={140} h={40} rounded={10} />
      </div>

      {/* Export config panel */}
      <SkeletonCard>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <ShimmerBar w={80} h={11} />
              <ShimmerBar w="100%" h={36} rounded={8} />
            </div>
          ))}
        </div>
        <ShimmerBar w="100%" h={1} />
        <div className="mt-4 flex items-center justify-between">
          <ShimmerBar w={160} h={13} />
          <ShimmerBar w={160} h={40} rounded={10} />
        </div>
      </SkeletonCard>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Preview table */}
      <SkeletonCard>
        <ShimmerBar w={140} h={14} />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-4">
              <ShimmerBar w={160} h={12} />
              <ShimmerBar w={100} h={12} />
              <ShimmerBar w={80} h={12} />
              <ShimmerBar w={120} h={12} />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </div>
  );
}
