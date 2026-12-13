"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { Workspace, listWorkspaces, createWorkspace } from "@/lib/api";

const ACCENTS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-cyan-500 to-blue-600",
  "from-rose-500 to-pink-600",
];

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const fetchWorkspaces = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listWorkspaces();
      setWorkspaces(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load workspaces. Ensure the backend API is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    listWorkspaces()
      .then((data) => {
        if (active) {
          setWorkspaces(data);
          setError("");
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load workspaces. Ensure the backend API is running."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setCreateError("");
    try {
      const ws = await createWorkspace(newName.trim(), newDesc.trim());
      setWorkspaces((prev) => [ws, ...prev]);
      setShowCreate(false);
      setNewName("");
      setNewDesc("");
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Failed to create workspace");
    } finally {
      setCreating(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-10">
      {/* Top Bar */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/80 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Workspaces</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Organize isolated document collections and launch CRAG chat sessions.
          </p>
        </div>

        <button
          onClick={() => {
            setShowCreate((prev) => !prev);
            setCreateError("");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-500 transition-colors shrink-0"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          New Workspace
        </button>
      </div>

      {/* Create Workspace Panel */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-2xl border border-zinc-800 bg-[#111114] p-6 shadow-xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Create a new workspace</h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Workspace Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Engineering Docs"
                required
                autoFocus
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Description (optional)
              </label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Architecture specs, runbooks, RFCs"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {createError && (
            <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {createError}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={creating}
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors"
            >
              {creating ? "Creating..." : "Create Workspace"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowCreate(false);
                setNewName("");
                setNewDesc("");
              }}
              className="rounded-xl border border-zinc-800 px-4 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Error State */}
      {error && (
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-red-500/25 bg-red-500/10 p-4">
          <div className="text-xs text-red-300">
            <p className="font-semibold text-red-200">Connection Error</p>
            <p className="mt-0.5 text-red-300/80">{error}</p>
          </div>
          <button
            onClick={fetchWorkspaces}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/20 shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Workspace Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-zinc-800/70 bg-zinc-900/40"
            />
          ))}
        </div>
      ) : workspaces.length === 0 && !error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 py-20 px-4 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-zinc-200">No workspaces yet</h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Create your first workspace to upload PDF, DOCX, Markdown, or TXT documents and
            query them with CRAG.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            + Create First Workspace
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => {
            const initials = ws.name.slice(0, 2).toUpperCase();
            const accent = ACCENTS[ws.name.charCodeAt(0) % ACCENTS.length];
            return (
              <div
                key={ws.id}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-[#111114] p-5 hover:border-zinc-700 transition-all"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${accent} text-xs font-bold text-white shadow-sm`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/${ws.id}`}
                        className="block truncate text-sm font-semibold text-white group-hover:text-blue-400 transition-colors"
                      >
                        {ws.name}
                      </Link>
                      <p className="mt-0.5 text-[11px] font-mono text-zinc-500 truncate">
                        /{ws.slug}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-zinc-400 line-clamp-2 min-h-[2rem] leading-relaxed">
                    {ws.description || "Isolated AI knowledge base workspace."}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                    <span>
                      {ws.member_count} member{ws.member_count !== 1 ? "s" : ""}
                    </span>
                    <span>·</span>
                    <span>
                      {new Date(ws.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/dashboard/${ws.id}`}
                      className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-zinc-700 hover:text-white transition-colors"
                    >
                      Docs
                    </Link>
                    <Link
                      href={`/dashboard/${ws.id}/chat`}
                      className="rounded-lg bg-blue-600/15 border border-blue-500/25 px-2.5 py-1 text-[11px] font-medium text-blue-400 hover:bg-blue-600 hover:text-white transition-colors"
                    >
                      Chat
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
