export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-2/3 animate-pulse bg-[var(--line)]" />
      <div className="h-48 w-full animate-pulse bg-[var(--line)]" />
    </div>
  );
}
