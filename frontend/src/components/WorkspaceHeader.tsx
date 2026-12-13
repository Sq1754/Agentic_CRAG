"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface WorkspaceHeaderProps {
  workspaceId: string;
  workspaceName?: string;
  documentCount?: number;
  rightSlot?: React.ReactNode;
}

export default function WorkspaceHeader({
  workspaceId,
  workspaceName,
  documentCount,
  rightSlot,
}: WorkspaceHeaderProps) {
  const pathname = usePathname();
  const isChat = pathname?.includes("/chat");

  return (
    <div className="border-b border-zinc-800/80 bg-[#09090b]/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 h-13 py-2">
        {/* Left: Breadcrumb */}
        <div className="flex items-center gap-2 min-w-0 text-xs">
          <Link
            href="/dashboard"
            className="text-zinc-500 hover:text-zinc-200 transition-colors shrink-0"
          >
            Workspaces
          </Link>
          <span className="text-zinc-700">/</span>
          <span className="font-medium text-zinc-200 truncate max-w-[180px] sm:max-w-[260px]">
            {workspaceName || "Workspace"}
          </span>
        </div>

        {/* Center/Right: Unified Tabs */}
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900/70 p-0.5">
            <Link
              href={`/dashboard/${workspaceId}`}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all ${
                !isChat
                  ? "bg-zinc-800 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 2.5h6l3 3v8h-9v-11z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <path d="M9.5 2.5v3h3" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              Documents
              {typeof documentCount === "number" && (
                <span className="rounded bg-zinc-700/70 px-1.5 py-0.2 text-[10px] text-zinc-300">
                  {documentCount}
                </span>
              )}
            </Link>
            <Link
              href={`/dashboard/${workspaceId}/chat`}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-all ${
                isChat
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                <path
                  d="M2.5 3.5h11v7.5h-6l-3.5 2.5V11h-1.5V3.5z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
              AI Chat
            </Link>
          </div>
          {rightSlot}
        </div>
      </div>
    </div>
  );
}
