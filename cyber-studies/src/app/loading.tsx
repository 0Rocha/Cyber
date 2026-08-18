export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-40 animate-pulse bg-[var(--line)]" />
      <div className="h-16 w-64 animate-pulse bg-[var(--line)]" />
      <div className="h-24 w-full animate-pulse bg-[var(--line)]" />
    </div>
  );
}
