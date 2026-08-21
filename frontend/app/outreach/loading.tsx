import { ShimmerBar, SkeletonCard, KanbanColumnSkeleton } from "@/components/ui/SkeletonShimmer";

export default function OutreachLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <ShimmerBar w={200} h={22} />
          <ShimmerBar w={300} h={13} />
        </div>
        <div className="flex gap-3">
          <ShimmerBar w={100} h={36} rounded={10} />
          <ShimmerBar w={120} h={36} rounded={10} />
        </div>
      </div>

      {/* Pipeline stage overview strip */}
      <SkeletonCard className="!rounded-xl">
        <div className="flex gap-6">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1 flex-1">
              <ShimmerBar w={40} h={20} rounded={9999} />
              <ShimmerBar w="80%" h={10} />
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* Kanban board — 9 pipeline stages (Module 11) */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <KanbanColumnSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
