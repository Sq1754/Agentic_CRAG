"use client";

import { Citation } from "@/lib/api";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[] | null;
  relevanceStatus?: string | null;
  loopCount?: number;
  latencyMs?: number | null;
  isStreaming?: boolean;
}

/** Lightweight safe formatter for bold (**text**), inline code (`code`), and lines. */
function renderFormattedLine(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-zinc-800/90 px-1.5 py-0.5 font-mono text-[12px] text-blue-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
  });
}

function FormattedAnswer({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-3 text-sm leading-relaxed text-zinc-200">
      {blocks.map((block, bIdx) => {
        const lines = block.split("\n");
        const isBulletList = lines.every(
          (l) => l.trim().startsWith("- ") || l.trim().startsWith("* ") || l.trim() === ""
        );
        if (isBulletList) {
          return (
            <ul key={bIdx} className="list-disc pl-5 space-y-1.5 text-zinc-200">
              {lines
                .filter((l) => l.trim().length > 0)
                .map((l, lIdx) => (
                  <li key={lIdx}>
                    {renderFormattedLine(l.trim().replace(/^[-*]\s+/, ""), `${bIdx}-${lIdx}`)}
                  </li>
                ))}
            </ul>
          );
        }
        return (
          <p key={bIdx} className="whitespace-pre-wrap">
            {lines.map((line, lIdx) => (
              <span key={lIdx}>
                {renderFormattedLine(line, `${bIdx}-${lIdx}`)}
                {lIdx < lines.length - 1 && "\n"}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export default function ChatMessage({
  role,
  content,
  citations,
  relevanceStatus,
  loopCount,
  latencyMs,
  isStreaming,
}: ChatMessageProps) {
  if (role === "user") {
    return (
      <div className="mb-6 flex justify-end">
        <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-sm text-white leading-relaxed shadow-sm shadow-blue-600/20">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8 flex gap-3.5">
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white shadow-sm">
        AI
      </div>

      <div className="min-w-0 flex-1 space-y-3.5">
        {isStreaming && !content ? (
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-3 w-fit">
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-xs text-zinc-400">
              Retrieving, grading relevance, and generating answer...
            </span>
          </div>
        ) : (
          <div className="rounded-2xl rounded-tl-sm border border-zinc-800/80 bg-[#111114] px-4 py-3.5">
            <FormattedAnswer text={content} />
          </div>
        )}

        {/* Citations */}
        {citations && citations.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
              Verified Sources ({citations.length})
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {citations.map((c, i) => (
                <div
                  key={c.chunk_id || i}
                  className="rounded-xl border border-zinc-800/90 bg-zinc-900/50 p-3 hover:border-zinc-700 transition-colors"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-emerald-400">
                      {c.source}
                    </span>
                    <span className="shrink-0 rounded-md bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {(c.score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                    {c.preview}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CRAG Telemetry Badges */}
        {!isStreaming && (relevanceStatus || (loopCount ?? 0) > 0 || latencyMs != null) && (
          <div className="flex flex-wrap items-center gap-2">
            {relevanceStatus && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  relevanceStatus === "relevant"
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                    : relevanceStatus === "fallback"
                    ? "border-amber-500/25 bg-amber-500/10 text-amber-400"
                    : "border-zinc-700 bg-zinc-800 text-zinc-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    relevanceStatus === "relevant"
                      ? "bg-emerald-400"
                      : relevanceStatus === "fallback"
                      ? "bg-amber-400"
                      : "bg-zinc-400"
                  }`}
                />
                {relevanceStatus === "relevant"
                  ? "Grounded in Workspace Docs"
                  : relevanceStatus === "fallback"
                  ? "Web Search Fallback"
                  : relevanceStatus}
              </span>
            )}
            {(loopCount ?? 0) > 0 && (
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-[11px] text-zinc-400">
                {loopCount} query rewrite{loopCount !== 1 ? "s" : ""}
              </span>
            )}
            {latencyMs != null && (
              <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 font-mono text-[11px] text-zinc-500">
                {latencyMs < 1000
                  ? `${latencyMs.toFixed(0)}ms`
                  : `${(latencyMs / 1000).toFixed(1)}s`}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
