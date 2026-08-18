export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse bg-[var(--line)]" />
      <div className="h-32 w-full animate-pulse bg-[var(--line)]" />
    </div>
  );
}
