import { cn } from "@/utils/cn";

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800",
        className,
      )}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <LoadingSkeleton className="h-7 w-48" />
          <LoadingSkeleton className="mt-3 h-4 w-72" />
        </div>
        <LoadingSkeleton className="h-10 w-32" />
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <LoadingSkeleton key={index} className="h-28" />
        ))}
      </div>
      <LoadingSkeleton className="h-96" />
    </div>
  );
}
