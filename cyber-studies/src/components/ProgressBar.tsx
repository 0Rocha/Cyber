export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--line)]"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progresso"}
      >
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      {label ? (
        <span className="w-10 text-right font-mono text-xs text-[var(--muted)]">
          {percent}%
        </span>
      ) : null}
    </div>
  );
}
