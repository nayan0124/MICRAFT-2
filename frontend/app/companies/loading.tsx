import { StatCardSkeleton, TableSkeleton, ShimmerBar, SkeletonCard } from "@/components/ui/SkeletonShimmer";

export default function CompaniesLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={180} h={22} />
          <ShimmerBar w={260} h={13} />
        </div>
        <div className="flex gap-3">
          <ShimmerBar w={100} h={36} rounded={10} />
          <ShimmerBar w={120} h={36} rounded={10} />
        </div>
      </div>

      {/* Filter bar */}
      <SkeletonCard className="!rounded-xl">
        <div className="flex gap-3 flex-wrap">
          {Array.from({ length: 5 }).map((_, i) => (
            <ShimmerBar key={i} w={100 + i * 20} h={32} rounded={8} />
          ))}
        </div>
      </SkeletonCard>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Company table */}
      <TableSkeleton rows={10} cols={7} />
    </div>
  );
}
