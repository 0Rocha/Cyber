"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { apiFetch } from "@/lib/api";

type Check = { id: string; key: string; label: string; done: boolean };

export function Checklist({ topicId, checks }: { topicId: string; checks: Check[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function toggle(check: Check) {
    setError(null);
    try {
      await apiFetch(`/api/topics/${topicId}/checks`, {
        method: "PATCH",
        body: JSON.stringify({ checkId: check.id, done: !check.done }),
      });
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro no checklist.");
    }
  }

  return (
    <div>
      <ul className="space-y-2">
        {checks.map((check) => (
          <li key={check.id}>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={check.done}
                disabled={pending}
                onChange={() => toggle(check)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <span className={check.done ? "text-[var(--muted)] line-through" : ""}>
                {check.label}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {error ? <p className="mt-2 text-sm text-red-400">{error}</p> : null}
    </div>
  );
}
