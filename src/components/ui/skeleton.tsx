export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-canvas-parchment rounded-md ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-lg p-6 border border-hairline space-y-3">
      <Skeleton className="h-48 w-full rounded-md" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
