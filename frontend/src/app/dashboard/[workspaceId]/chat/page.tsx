"use client";

import { useEffect, useState, useRef, useCallback, useId } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
  ChatSession,
  Citation,
  Workspace,
  getWorkspace,
  listSessions,
  createSession,
  getSessionMessages,
  deleteSession,
  executeQuery,
} from "@/lib/api";
import WorkspaceHeader from "@/components/WorkspaceHeader";
import SessionSidebar from "@/components/SessionSidebar";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[] | null;
  relevanceStatus?: string | null;
  loopCount?: number;
  latencyMs?: number | null;
  isStreaming?: boolean;
}

const SUGGESTED_PROMPTS = [
  "Summarize the key takeaways from the uploaded documents",
  "What architecture or methodology is described in these files?",
  "List any important requirements, limits, or rules mentioned",
  "Identify gaps or open questions across the knowledge base",
];

export default function ChatPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const workspaceId = params.workspaceId as string;

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [isQuerying, setIsQuerying] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(0);
  const idBase = useId();

  const nextLocalId = (prefix: string) => {
    msgCounterRef.current += 1;
    return `${prefix}-${idBase}-${msgCounterRef.current}`;
  };

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const loadWorkspaceAndSessions = useCallback(async () => {
    if (!user) return;
    try {
      const [ws, sess] = await Promise.all([
        getWorkspace(workspaceId),
        listSessions(workspaceId),
      ]);
      setWorkspace(ws);
      setSessions(sess);
    } catch {
      // Ignore transient errors on initial load
    }
  }, [user, workspaceId]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([getWorkspace(workspaceId), listSessions(workspaceId)])
      .then(([ws, sess]) => {
        if (active) {
          setWorkspace(ws);
          setSessions(sess);
        }
      })
      .catch(() => {
        // Ignore transient errors on initial load
      });
    return () => {
      active = false;
    };
  }, [user, workspaceId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectSession = async (session: ChatSession) => {
    setActiveSession(session);
    try {
      const msgs = await getSessionMessages(workspaceId, session.id);
      setMessages(
        msgs.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          citations: m.citations,
          relevanceStatus: m.relevance_status,
          loopCount: m.loop_count,
          latencyMs: m.latency_ms,
        }))
      );
    } catch {
      setMessages([]);
    }
  };

  const handleNewChat = async () => {
    try {
      const session = await createSession(workspaceId);
      setSessions((prev) => [session, ...prev]);
      setActiveSession(session);
      setMessages([]);
    } catch (e) {
      console.error("Failed to create session", e);
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    await deleteSession(workspaceId, sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSession?.id === sessionId) {
      setActiveSession(null);
      setMessages([]);
    }
  };

  const handleSend = async (query: string) => {
    if (!query.trim() || isQuerying) return;

    let session = activeSession;
    if (!session) {
      session = await createSession(workspaceId, query.slice(0, 60));
      setSessions((prev) => [session!, ...prev]);
      setActiveSession(session);
    }

    const userMsg: DisplayMessage = {
      id: nextLocalId("user"),
      role: "user",
      content: query,
    };
    setMessages((prev) => [...prev, userMsg]);

    const assistantId = nextLocalId("assistant");
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "", isStreaming: true },
    ]);
    setIsQuerying(true);

    try {
      const response = await executeQuery(workspaceId, query, session.id);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: response.answer,
                citations: response.citations,
                relevanceStatus: response.relevance_status,
                loopCount: response.loop_count,
                latencyMs: response.latency_ms,
                isStreaming: false,
              }
            : m
        )
      );
      loadWorkspaceAndSessions();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Query failed";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `Error: ${message}`, isStreaming: false }
            : m
        )
      );
    } finally {
      setIsQuerying(false);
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
    <div className="flex h-[calc(100vh-56px)] flex-col">
      <WorkspaceHeader
        workspaceId={workspaceId}
        workspaceName={workspace?.name}
        rightSlot={
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-300"
          >
            History
          </button>
        }
      />

      <div className="flex flex-1 min-h-0">
        <SessionSidebar
          sessions={sessions}
          activeSessionId={activeSession?.id}
          onSelect={handleSelectSession}
          onNewChat={handleNewChat}
          onDelete={handleDeleteSession}
          openMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <div className="flex flex-1 flex-col min-w-0 bg-[#09090b]">
          <div className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-4 py-12 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/25 bg-blue-500/10 text-blue-400">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M4 6h16v10H8l-4 3V6z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-white">
                  Query {workspace?.name || "your workspace"}
                </h2>
                <p className="mt-2 max-w-md text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  DocuMind searches your indexed documents with Hybrid RRF, reranks chunks,
                  and self-corrects weak retrievals before answering.
                </p>

                <div className="mt-7 grid w-full max-w-xl gap-2.5 sm:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      disabled={isQuerying}
                      className="rounded-xl border border-zinc-800/90 bg-[#111114] px-4 py-3 text-left text-xs text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900 hover:text-white transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-3xl px-4 py-6">
                {messages.map((msg) => (
                  <ChatMessage
                    key={msg.id}
                    role={msg.role}
                    content={msg.content}
                    citations={msg.citations}
                    relevanceStatus={msg.relevanceStatus}
                    loopCount={msg.loopCount}
                    latencyMs={msg.latencyMs}
                    isStreaming={msg.isStreaming}
                  />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          <ChatInput onSend={handleSend} disabled={isQuerying} />
        </div>
      </div>
    </div>
  );
}
