import { ShimmerBar, SkeletonCard, StatCardSkeleton } from "@/components/ui/SkeletonShimmer";

export default function AnalyticsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={200} h={22} />
          <ShimmerBar w={320} h={13} />
        </div>
        <div className="flex gap-3">
          <ShimmerBar w={120} h={36} rounded={10} />
          <ShimmerBar w={100} h={36} rounded={10} />
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <SkeletonCard key={i}>
            <ShimmerBar w={140} h={14} />
            <div className="mt-4" style={{ height: 220, position: "relative", overflow: "hidden" }}>
              <div className="shimmer-sweep" />
            </div>
          </SkeletonCard>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Large chart */}
        <div className="lg:col-span-2">
          <SkeletonCard>
            <ShimmerBar w={160} h={14} />
            <div className="mt-4" style={{ height: 180, position: "relative", overflow: "hidden" }}>
              <div className="shimmer-sweep" />
            </div>
          </SkeletonCard>
        </div>
        {/* Donut */}
        <SkeletonCard>
          <ShimmerBar w={100} h={14} />
          <div className="mt-6 flex justify-center">
            <div className="w-32 h-32 rounded-full" style={{ background: "var(--surface-elevated)", position: "relative", overflow: "hidden" }}>
              <div className="shimmer-sweep" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ background: "var(--surface-elevated)" }} />
                <ShimmerBar w="80%" h={11} />
              </div>
            ))}
          </div>
        </SkeletonCard>
      </div>
    </div>
  );
}
