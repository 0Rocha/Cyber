"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/components/Toast";

type Note = {
  id: string;
  body: string;
  updatedAt: string;
};

export function NotesPanel({ topicId, notes }: { topicId: string; notes: Note[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBody, setEditBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function createNote() {
    setError(null);
    try {
      await apiFetch("/api/notes", {
        method: "POST",
        body: JSON.stringify({ topicId, body: draft }),
      });
      setDraft("");
      toast("Anotação salva");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao salvar.");
    }
  }

  async function saveNote(id: string) {
    setError(null);
    try {
      await apiFetch(`/api/notes/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ body: editBody }),
      });
      setEditingId(null);
      toast("Anotação atualizada");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao atualizar.");
    }
  }

  async function removeNote(id: string) {
    setError(null);
    try {
      await apiFetch(`/api/notes/${id}`, { method: "DELETE" });
      toast("Anotação excluída");
      startTransition(() => router.refresh());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro ao excluir.");
    }
  }

  return (
    <section>
      <h2 className="text-sm font-medium">Anotações</h2>
      <textarea
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="O que ficou claro, o que ainda não."
        rows={4}
        className="mt-3 w-full resize-y rounded-md border border-[var(--line)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
      />
      <button
        type="button"
        onClick={createNote}
        disabled={pending || draft.trim().length === 0}
        className="mt-2 rounded-md border border-[var(--line)] px-3 py-1.5 text-sm disabled:opacity-40"
      >
        Salvar anotação
      </button>
      {error ? <p className="mt-2 text-sm text-red-400">{error}</p> : null}
      <ul className="mt-6 space-y-4">
        {notes.length === 0 ? (
          <li className="text-sm text-[var(--muted)]">Nenhuma anotação neste tópico.</li>
        ) : (
          notes.map((note) => (
            <li key={note.id} className="border-t border-[var(--line)] pt-4">
              {editingId === note.id ? (
                <div>
                  <textarea
                    value={editBody}
                    onChange={(event) => setEditBody(event.target.value)}
                    rows={4}
                    className="w-full resize-y rounded-md border border-[var(--line)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => saveNote(note.id)}
                      className="text-sm text-[var(--accent)]"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="text-sm text-[var(--muted)]"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                  <p className="mt-2 font-mono text-xs text-[var(--muted)]">
                    {new Date(note.updatedAt).toLocaleString("pt-BR")}
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(note.id);
                        setEditBody(note.body);
                      }}
                      className="text-sm text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => removeNote(note.id)}
                      className="text-sm text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
