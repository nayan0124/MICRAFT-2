import { StatCardSkeleton, TableSkeleton, ShimmerBar, SkeletonCard } from "@/components/ui/SkeletonShimmer";

export default function LeadsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={200} h={22} />
          <ShimmerBar w={340} h={13} />
        </div>
        <div className="flex gap-3">
          <ShimmerBar w={110} h={36} rounded={10} />
          <ShimmerBar w={110} h={36} rounded={10} />
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Filter strip */}
      <SkeletonCard className="!rounded-xl">
        <div className="flex items-center gap-3 flex-wrap">
          <ShimmerBar w={220} h={36} rounded={10} />
          {Array.from({ length: 4 }).map((_, i) => (
            <ShimmerBar key={i} w={120} h={36} rounded={8} />
          ))}
          <ShimmerBar w={80} h={36} rounded={8} />
        </div>
      </SkeletonCard>

      {/* Unified lead table — 8 columns (Module 10 layout) */}
      <TableSkeleton rows={12} cols={8} />

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <ShimmerBar w={140} h={12} />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <ShimmerBar key={i} w={36} h={36} rounded={8} />
          ))}
        </div>
      </div>
    </div>
  );
}
