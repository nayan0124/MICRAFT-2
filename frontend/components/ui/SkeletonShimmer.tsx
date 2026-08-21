/**
 * Shared glass-card shimmer skeleton component.
 * Used by all route-level loading.tsx files.
 */

/** A single shimmer bar */
export function ShimmerBar({ w = "100%", h = 16, rounded = 8 }: { w?: string | number; h?: number; rounded?: number }) {
  return (
    <div
      className="shimmer-bar"
      style={{
        width: w,
        height: h,
        borderRadius: rounded,
        background: "var(--surface-elevated)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div className="shimmer-sweep" />
    </div>
  );
}

/** A glass-card skeleton shell */
export function SkeletonCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`glass-panel ${className}`}
      style={{ padding: "1.25rem", overflow: "hidden" }}
    >
      {children}
    </div>
  );
}

/** KPI stat card skeleton */
export function StatCardSkeleton() {
  return (
    <SkeletonCard>
      <div className="flex flex-col gap-3">
        <ShimmerBar w={80} h={12} />
        <ShimmerBar w="55%" h={28} />
        <ShimmerBar w="40%" h={10} />
      </div>
    </SkeletonCard>
  );
}

/** Table row skeleton */
export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: "12px 14px" }}>
          <ShimmerBar w={i === 0 ? "80%" : i === cols - 1 ? "60%" : "70%"} h={12} />
        </td>
      ))}
    </tr>
  );
}

/** Full table skeleton */
export function TableSkeleton({ rows = 8, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <SkeletonCard>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <ShimmerBar w={160} h={14} />
        <ShimmerBar w={100} h={32} rounded={10} />
      </div>
      {/* Table */}
      <table className="data-table">
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} style={{ padding: "10px 14px" }}>
                <ShimmerBar w={60} h={10} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <TableRowSkeleton key={i} cols={cols} />
          ))}
        </tbody>
      </table>
    </SkeletonCard>
  );
}

/** Kanban column skeleton */
export function KanbanColumnSkeleton() {
  return (
    <div className="flex flex-col gap-3 min-w-[240px]">
      <div className="flex items-center justify-between mb-2">
        <ShimmerBar w={100} h={14} />
        <ShimmerBar w={28} h={20} rounded={9999} />
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <SkeletonCard key={i}>
          <div className="flex flex-col gap-2">
            <ShimmerBar w="85%" h={13} />
            <ShimmerBar w="60%" h={10} />
            <div className="flex gap-2 mt-1">
              <ShimmerBar w={52} h={20} rounded={9999} />
              <ShimmerBar w={52} h={20} rounded={9999} />
            </div>
          </div>
        </SkeletonCard>
      ))}
    </div>
  );
}
