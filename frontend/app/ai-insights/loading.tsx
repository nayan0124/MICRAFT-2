import { ShimmerBar, SkeletonCard } from "@/components/ui/SkeletonShimmer";

export default function AiInsightsLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="space-y-2">
        <ShimmerBar w={220} h={22} />
        <ShimmerBar w={360} h={13} />
      </div>

      {/* Search */}
      <SkeletonCard className="!rounded-xl">
        <div className="flex gap-3">
          <ShimmerBar w="100%" h={44} rounded={12} />
          <ShimmerBar w={100} h={44} rounded={12} />
        </div>
      </SkeletonCard>

      {/* Decision maker cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i}>
            <div className="flex items-start gap-3 mb-4">
              {/* Avatar */}
              <div className="w-10 h-10 rounded-full flex-shrink-0" style={{ background: "var(--surface-elevated)", position: "relative", overflow: "hidden" }}>
                <div className="shimmer-sweep" />
              </div>
              <div className="flex-1 space-y-2">
                <ShimmerBar w="70%" h={14} />
                <ShimmerBar w="50%" h={11} />
              </div>
            </div>
            <div className="space-y-2">
              <ShimmerBar w="90%" h={11} />
              <ShimmerBar w="75%" h={11} />
            </div>
            <div className="flex gap-2 mt-4">
              <ShimmerBar w={80} h={24} rounded={9999} />
              <ShimmerBar w={60} h={24} rounded={9999} />
            </div>
          </SkeletonCard>
        ))}
      </div>
    </div>
  );
}
