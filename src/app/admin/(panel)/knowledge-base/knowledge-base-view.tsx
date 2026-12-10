"use client";

import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorNote, Skeleton } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useAdmin } from "@/features/admin/auth";
import { PageHeader, tableClass as t } from "@/features/admin/components/ui";
import type { KBCategory, KBDocument } from "@/features/admin/types";
import { useResource } from "@/hooks/use-resource";
import { ApiError, apiGet } from "@/lib/api-client";

const CATEGORIES: KBCategory[] = ["faq", "policy", "service", "about"];

type Draft = Omit<KBDocument, "id" | "updated_at" | "tags" | "question" | "topic"> & {
  question: string;
  topic: string;
};

const EMPTY: Draft = { slug: "", title: "", category: "faq", lang: "en", content: "", question: "", topic: "" };

function DocumentForm({
  initial,
  originalSlug,
  onSaved,
  onCancel,
}: {
  initial: Draft;
  originalSlug: string | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { request } = useAdmin();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const body = {
      ...draft,
      question: draft.category === "faq" ? draft.question || draft.title : null,
      topic: draft.topic || null,
    };
    try {
      if (originalSlug) await request("PUT", `/api/admin/kb/documents/${originalSlug}`, { body });
      else await request("POST", "/api/admin/kb/documents", { body });
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Category" htmlFor="kb-category">
          <Select id="kb-category" value={draft.category} onChange={(e) => set("category", e.target.value as KBCategory)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Language" htmlFor="kb-lang">
          <Select id="kb-lang" value={draft.lang} onChange={(e) => set("lang", e.target.value as "en" | "bn")}>
            <option value="en">English</option>
            <option value="bn">Bangla</option>
          </Select>
        </Field>
        <Field label="Topic" htmlFor="kb-topic" hint="Optional, e.g. hours">
          <Input id="kb-topic" value={draft.topic} onChange={(e) => set("topic", e.target.value)} />
        </Field>
      </div>
      <Field label={draft.category === "faq" ? "Question" : "Title"} htmlFor="kb-title">
        <Input id="kb-title" required value={draft.title} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="Slug" htmlFor="kb-slug" hint="Lowercase words joined by dashes, e.g. faq-parking-en">
        <Input
          id="kb-slug"
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          value={draft.slug}
          onChange={(e) => set("slug", e.target.value)}
        />
      </Field>
      <Field label={draft.category === "faq" ? "Answer" : "Content"} htmlFor="kb-content">
        <Textarea
          id="kb-content"
          required
          rows={8}
          value={draft.content}
          onChange={(e) => set("content", e.target.value)}
        />
      </Field>
      {error && <ErrorNote>{error}</ErrorNote>}
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save & re-index"}
        </Button>
      </div>
    </form>
  );
}

export default function KnowledgeBaseView() {
  const { request } = useAdmin();
  const [category, setCategory] = useState("");
  const [lang, setLang] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{ draft: Draft; slug: string | null } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const docs = useResource(`kb:${category}:${lang}`, () =>
    apiGet<KBDocument[]>("/api/kb/documents", { category, lang }),
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (docs.data ?? []).filter(
      (d) => !q || d.title.toLowerCase().includes(q) || d.content.toLowerCase().includes(q) || d.slug.includes(q),
    );
  }, [docs.data, search]);

  async function remove(doc: KBDocument) {
    if (!window.confirm(`Delete “${doc.title}”? The assistant will stop using it.`)) return;
    setError(null);
    try {
      await request("DELETE", `/api/admin/kb/documents/${doc.slug}`);
      setNotice("Document deleted. The index was updated.");
      docs.reload();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Delete failed");
    }
  }

  async function reindex() {
    setError(null);
    try {
      await request("POST", "/api/admin/kb/reindex");
      setNotice("Re-indexing started in the background.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Re-index failed");
    }
  }

  return (
    <>
      <PageHeader
        title="Knowledge base"
        description="FAQs, policies and service pages the assistant answers from. Changes are re-embedded automatically."
        actions={
          <>
            <Button variant="secondary" onClick={reindex}>
              <RefreshCw /> Re-index all
            </Button>
            <Button onClick={() => setEditing({ draft: EMPTY, slug: null })}>
              <Plus /> New document
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3" role="search">
        <label htmlFor="kb-search" className="sr-only">
          Search documents
        </label>
        <Input
          id="kb-search"
          placeholder="Search title or content…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-72"
        />
        <label htmlFor="kb-f-cat" className="sr-only">
          Category
        </label>
        <Select id="kb-f-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="w-40">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <label htmlFor="kb-f-lang" className="sr-only">
          Language
        </label>
        <Select id="kb-f-lang" value={lang} onChange={(e) => setLang(e.target.value)} className="w-36">
          <option value="">All languages</option>
          <option value="en">English</option>
          <option value="bn">Bangla</option>
        </Select>
      </div>

      {notice && (
        <p role="status" className="mb-4 rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary">
          {notice}
        </p>
      )}
      {error && <ErrorNote className="mb-4">{error}</ErrorNote>}

      {!docs.data ? (
        <Skeleton className="h-96 rounded-xl" />
      ) : visible.length === 0 ? (
        <EmptyState title="No documents match" />
      ) : (
        <div className={t.wrap}>
          <table className={t.table}>
            <thead>
              <tr>
                <th className={t.th}>Title</th>
                <th className={t.th}>Category</th>
                <th className={t.th}>Language</th>
                <th className={t.th}>Updated</th>
                <th className={`${t.th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((d) => (
                <tr key={d.id} className={t.row}>
                  <td className={t.td}>
                    <p className="font-medium">{d.title}</p>
                    <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-muted-foreground">{d.content}</p>
                  </td>
                  <td className={t.td}>
                    <Badge variant="primary">{d.category}</Badge>
                  </td>
                  <td className={t.td}>{d.lang === "bn" ? "Bangla" : "English"}</td>
                  <td className={`${t.td} text-muted-foreground tabular-nums`}>
                    {new Date(d.updated_at).toLocaleDateString("en-GB")}
                  </td>
                  <td className={`${t.td} text-right`}>
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Edit ${d.title}`}
                        onClick={() =>
                          setEditing({
                            slug: d.slug,
                            draft: {
                              slug: d.slug, title: d.title, category: d.category, lang: d.lang,
                              content: d.content, question: d.question ?? "", topic: d.topic ?? "",
                            },
                          })
                        }
                      >
                        <Pencil />
                      </Button>
                      <Button size="sm" variant="ghost" aria-label={`Delete ${d.title}`} onClick={() => remove(d)}>
                        <Trash2 />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.slug ? "Edit document" : "New document"}
        description="Saving re-embeds the knowledge base so the assistant uses the new text."
      >
        {editing && (
          <DocumentForm
            initial={editing.draft}
            originalSlug={editing.slug}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              setNotice("Saved. The assistant will use the new text in a few seconds.");
              docs.reload();
            }}
          />
        )}
      </Modal>
    </>
  );
}
