/**
 * Breadcrumbs: src > app > components > ui > skeleton
 * Purpose: Render the skeleton UI module for its feature area.
 * Public contract: Exports the module surface used by adjacent features and callers.
 */
import { cn } from "./utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

/**
 * Table skeleton loader matching RRLMS table structure
 */
function TableSkeleton({ rows = 5, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <th key={colIndex} className="px-4 py-3">
                  <Skeleton 
                    className="h-3" 
                    style={{ width: colIndex === 0 ? '8rem' : '6rem' }} 
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <td key={colIndex} className="px-4 py-3">
                    <Skeleton
                      className="h-4"
                      style={{ 
                        width: colIndex === 0 ? '10rem' : colIndex % 2 === 0 ? '7rem' : '5rem' 
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Card skeleton loader for dashboard metrics
 */
function CardSkeleton() {
  return (
    <div className="rounded-lg bg-white p-6 shadow-sm space-y-3">
      <Skeleton className="h-5 w-3/5" />
      <Skeleton className="h-8 w-2/5" />
      <Skeleton className="h-3.5 w-4/5" />
    </div>
  );
}

/**
 * List skeleton loader for approval items, tasks, etc.
 */
function ListSkeleton({ items = 3 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, index) => (
        <div key={index} className="rounded-lg border border-gray-200 bg-white p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-6 w-20" />
          </div>
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3.5 w-3/5" />
        </div>
      ))}
    </div>
  );
}

/**
 * Form skeleton loader
 */
function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <div className="flex gap-3">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-32" />
      </div>
    </div>
  );
}

function PageHeaderSkeleton({
  showBanner = false,
}: {
  showBanner?: boolean;
}) {
  return (
    <div className="mb-6 space-y-4">
      {showBanner ? (
        <div className="rounded bg-white/60 px-4 py-3">
          <Skeleton className="h-4 w-full max-w-3xl" />
        </div>
      ) : null}
      <div className="space-y-3">
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-5 w-[34rem] max-w-full" />
      </div>
    </div>
  );
}

function MetricCardGridSkeleton({
  cards = 4,
  className,
}: {
  cards?: number;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4", className)}>
      {Array.from({ length: cards }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}

function PageToolbarSkeleton({
  fields = 3,
  actions = 1,
  className,
}: {
  fields?: number;
  actions?: number;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 rounded-lg bg-white p-4 shadow-sm", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-wrap gap-4">
          {Array.from({ length: fields }).map((_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-11 rounded-lg",
                index === 0 ? "w-full max-w-xl" : "w-40",
              )}
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: actions }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-28 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}

function PageTabBarSkeleton({
  tabs = 6,
  className,
}: {
  tabs?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-4", className)}>
      {Array.from({ length: tabs }).map((_, index) => (
        <Skeleton key={index} className="h-6 w-24 rounded-full" />
      ))}
    </div>
  );
}

function PagePanelSkeleton({
  lines = 4,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg bg-white p-5 shadow-sm", className)}>
      <div className="mb-4 space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            className={cn("h-4", index === lines - 1 ? "w-2/3" : "w-full")}
          />
        ))}
      </div>
    </div>
  );
}

export {
  Skeleton,
  TableSkeleton,
  CardSkeleton,
  ListSkeleton,
  FormSkeleton,
  PageHeaderSkeleton,
  MetricCardGridSkeleton,
  PageToolbarSkeleton,
  PageTabBarSkeleton,
  PagePanelSkeleton,
};
