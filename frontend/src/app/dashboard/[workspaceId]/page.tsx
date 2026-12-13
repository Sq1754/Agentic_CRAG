"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import {
  Document,
  Workspace,
  getWorkspace,
  listDocuments,
  deleteDocument,
} from "@/lib/api";
import WorkspaceHeader from "@/components/WorkspaceHeader";
import DocumentUpload from "@/components/DocumentUpload";

const FILE_BADGES: Record<string, string> = {
  pdf: "border-red-500/25 bg-red-500/10 text-red-400",
  docx: "border-blue-500/25 bg-blue-500/10 text-blue-400",
  md: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  txt: "border-zinc-700 bg-zinc-800 text-zinc-300",
};

const STATUS_BADGES: Record<string, string> = {
  ready: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400",
  processing: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  failed: "border-red-500/25 bg-red-500/10 text-red-400",
};

export default function WorkspacePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const workspaceId = params.workspaceId as string;

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const loadData = useCallback(async () => {
    setError("");
    try {
      const [ws, docs] = await Promise.all([
        getWorkspace(workspaceId),
        listDocuments(workspaceId),
      ]);
      setWorkspace(ws);
      setDocuments(docs);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load workspace details."
      );
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([getWorkspace(workspaceId), listDocuments(workspaceId)])
      .then(([ws, docs]) => {
        if (active) {
          setWorkspace(ws);
          setDocuments(docs);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load workspace details."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, workspaceId]);

  const handleDelete = async (docId: string) => {
    setDeletingId(docId);
    try {
      await deleteDocument(workspaceId, docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const totalChunks = documents.reduce((acc, d) => acc + (d.chunk_count || 0), 0);
  const readyCount = documents.filter((d) => d.status === "ready").length;

  return (
    <div className="flex flex-col flex-1">
      <WorkspaceHeader
        workspaceId={workspaceId}
        workspaceName={workspace?.name}
        documentCount={documents.length}
      />

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        {/* Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {workspace?.name || "Workspace"}
            </h1>
            {workspace?.description && (
              <p className="mt-1 text-sm text-zinc-400">{workspace.description}</p>
            )}
          </div>

          <Link
            href={`/dashboard/${workspaceId}/chat`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition-colors shrink-0"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M2.5 3.5h11v7.5h-6l-3.5 2.5V11h-1.5V3.5z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            Ask AI Chat
          </Link>
        </div>

        {error && (
          <div className="flex items-center justify-between rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300">
            <span>{error}</span>
            <button
              onClick={loadData}
              className="rounded-lg border border-red-500/30 px-3 py-1 font-medium hover:bg-red-500/20"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-xl border border-zinc-800/90 bg-[#111114] p-4">
            <p className="text-[11px] font-medium text-zinc-500">Documents</p>
            <p className="mt-1 text-xl font-bold text-white">{documents.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-800/90 bg-[#111114] p-4">
            <p className="text-[11px] font-medium text-zinc-500">Indexed Ready</p>
            <p className="mt-1 text-xl font-bold text-emerald-400">{readyCount}</p>
          </div>
          <div className="rounded-xl border border-zinc-800/90 bg-[#111114] p-4">
            <p className="text-[11px] font-medium text-zinc-500">Vector Chunks</p>
            <p className="mt-1 text-xl font-bold text-blue-400">{totalChunks}</p>
          </div>
        </div>

        {/* Upload Section */}
        <section className="rounded-2xl border border-zinc-800/90 bg-[#111114] p-5 sm:p-6">
          <h2 className="mb-4 text-sm font-semibold text-white">Upload Knowledge</h2>
          <DocumentUpload workspaceId={workspaceId} onUploaded={loadData} />
        </section>

        {/* Document List */}
        <section className="rounded-2xl border border-zinc-800/90 bg-[#111114] overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-800/80 px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Indexed Corpus</h2>
            <span className="text-xs text-zinc-500">
              {documents.length} file{documents.length !== 1 ? "s" : ""}
            </span>
          </div>

          {documents.length === 0 ? (
            <div className="py-14 px-4 text-center">
              <p className="text-sm font-medium text-zinc-400">No documents indexed yet</p>
              <p className="mt-1 text-xs text-zinc-600">
                Upload a file above to build your workspace knowledge base.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/70">
              {documents.map((doc) => {
                const badgeClass =
                  FILE_BADGES[doc.file_type.toLowerCase()] || FILE_BADGES.txt;
                const statusClass =
                  STATUS_BADGES[doc.status] || STATUS_BADGES.failed;

                return (
                  <div
                    key={doc.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-zinc-900/40 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`inline-flex w-11 shrink-0 items-center justify-center rounded-lg border py-1 text-[10px] font-mono font-bold uppercase ${badgeClass}`}
                      >
                        {doc.file_type}
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-100">
                          {doc.filename}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                          <span>{doc.chunk_count} chunks</span>
                          <span>·</span>
                          <span>
                            {doc.file_size
                              ? `${(doc.file_size / 1024).toFixed(0)} KB`
                              : "—"}
                          </span>
                          <span>·</span>
                          <span>
                            {new Date(doc.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        {doc.error_message && (
                          <p className="mt-1 text-xs text-red-400">
                            {doc.error_message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 shrink-0">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${statusClass}`}
                      >
                        {doc.status}
                      </span>

                      {confirmDeleteId === doc.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleDelete(doc.id)}
                            disabled={deletingId === doc.id}
                            className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-500 disabled:opacity-50"
                          >
                            {deletingId === doc.id ? "..." : "Confirm"}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-zinc-700 px-2 py-1 text-[11px] text-zinc-400 hover:text-zinc-200"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(doc.id)}
                          className="rounded-lg border border-zinc-800 px-2.5 py-1 text-[11px] text-zinc-400 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
