import type { ReactNode } from 'react';

export function Skeleton({ className }: { className: string }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

export function Loading({ label, children, className }: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className} role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function TimeSlotsSkeleton({ reschedule = false }: { reschedule?: boolean }) {
  return (
    <Loading label="Checking availability" className={`grid gap-2 ${reschedule ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3'}`}>
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className={reschedule ? 'h-[46px] rounded-xl last:hidden sm:last:block' : 'h-12 rounded-xl'} />
      ))}
    </Loading>
  );
}

export function LoadError({ label, retry }: { label: string; retry: () => void }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-2 text-sm">
      {label}
      <button type="button" onClick={retry} className="min-h-11 px-2 font-semibold underline underline-offset-4">
        Retry
      </button>
    </div>
  );
}
