"use client";

import { ChatSession } from "@/lib/api";

interface SessionSidebarProps {
  sessions: ChatSession[];
  activeSessionId?: string;
  onSelect: (session: ChatSession) => void;
  onNewChat: () => void;
  onDelete: (sessionId: string) => void;
  openMobile?: boolean;
  onCloseMobile?: () => void;
}

export default function SessionSidebar({
  sessions,
  activeSessionId,
  onSelect,
  onNewChat,
  onDelete,
  openMobile = false,
  onCloseMobile,
}: SessionSidebarProps) {
  const content = (
    <div className="flex h-full w-68 flex-col border-r border-zinc-800/80 bg-[#0b0b0f]">
      {/* Top Action */}
      <div className="p-3.5 border-b border-zinc-800/70 flex items-center gap-2">
        <button
          onClick={onNewChat}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 hover:bg-blue-500 transition-colors"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
            <path d="M7 2.5v9M2.5 7h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          New Conversation
        </button>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
              <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Conversations ({sessions.length})
        </p>

        {sessions.length === 0 ? (
          <p className="px-3 py-8 text-xs text-zinc-600 text-center">
            No conversations yet. Ask a question to start.
          </p>
        ) : (
          sessions.map((session) => {
            const isActive = activeSessionId === session.id;
            return (
              <div
                key={session.id}
                onClick={() => {
                  onSelect(session);
                  onCloseMobile?.();
                }}
                className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors border ${
                  isActive
                    ? "border-blue-500/30 bg-blue-500/10 text-white"
                    : "border-transparent text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                }`}
              >
                <svg
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isActive ? "text-blue-400" : "text-zinc-600"
                  }`}
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M2.5 3.5h11v7.5h-6l-3.5 2.5V11h-1.5V3.5z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="flex-1 truncate text-xs font-medium">
                  {session.title || "New Chat"}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(session.id);
                  }}
                  className="shrink-0 rounded p-1 text-zinc-600 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 transition-all"
                  title="Delete conversation"
                >
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block h-full shrink-0">{content}</div>

      {/* Mobile Overlay */}
      {openMobile && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
