import { StatCardSkeleton, TableSkeleton, ShimmerBar, SkeletonCard } from "@/components/ui/SkeletonShimmer";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={200} h={22} />
          <ShimmerBar w={300} h={13} />
        </div>
        <ShimmerBar w={120} h={36} rounded={10} />
      </div>

      {/* KPI stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Chart row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <SkeletonCard>
            <ShimmerBar w={140} h={14} />
            <div className="mt-4" style={{ height: 200, position: "relative", overflow: "hidden" }}>
              <div className="shimmer-sweep" />
            </div>
          </SkeletonCard>
        </div>
        <SkeletonCard>
          <ShimmerBar w={100} h={14} />
          <div className="mt-6 flex justify-center">
            <div className="w-36 h-36 rounded-full" style={{ background: "var(--surface-elevated)", position: "relative", overflow: "hidden" }}>
              <div className="shimmer-sweep" />
            </div>
          </div>
        </SkeletonCard>
      </div>

      {/* Lead table */}
      <TableSkeleton rows={6} cols={6} />
    </div>
  );
}
