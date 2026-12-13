"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Ingest & Chunk",
    desc: "Upload PDF, DOCX, Markdown, or TXT. Documents are parsed, normalized, and split into overlapping semantic chunks.",
    tag: "PyMuPDF · Splitters",
  },
  {
    step: "02",
    title: "Hybrid RRF Search",
    desc: "Combines Qdrant dense embeddings (bge-small) with BM25 lexical search via Reciprocal Rank Fusion.",
    tag: "Qdrant + BM25",
  },
  {
    step: "03",
    title: "Self-Grading & Rewrite",
    desc: "Cross-encoder reranks chunks and an LLM grader validates relevance. Weak queries auto-rewrite or fall back to web search.",
    tag: "LangGraph Loop",
  },
  {
    step: "04",
    title: "Cited Verification",
    desc: "Answers are grounded strictly against verified context with hallucination checks and inline source citations.",
    tag: "Hallucination Guard",
  },
];

const CAPABILITIES = [
  {
    title: "Multi-Tenant Workspaces",
    desc: "Isolate knowledge bases per team or project with role-based access and tenant-scoped vector filtering.",
    accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    title: "Cross-Encoder Reranking",
    desc: "Fused retrieval candidates are scored pair-wise with BAAI/bge-reranker-base to surface only high-precision passages.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M4 6h12M6 10h8M8 14h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Automatic Web Fallback",
    desc: "When internal documents lack coverage after query rewriting, the agent seamlessly augments context via web search.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
        <path d="M3.5 10h13M10 3a10 10 0 0 1 0 14M10 3a10 10 0 0 0 0 14" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    title: "Multi-Format Ingestion",
    desc: "Native parsers handle PDFs, Word files, Markdown, and raw text up to 20 MB with per-document status tracking.",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M5 3h7l4 4v10H5V3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M12 3v4h4M8 11h5M8 14h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Persistent Chat Sessions",
    desc: "Maintain multiple conversation threads per workspace with saved citations, rewrite counts, and latency telemetry.",
    accent: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path
          d="M3.5 4.5h13v9h-7l-4 3v-3h-2v-9z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "Production Stack",
    desc: "Powered by FastAPI, PostgreSQL, Qdrant Cloud, Groq inference, and Next.js App Router with JWT authentication.",
    accent: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
        <path d="M10 2.5L17 6.5v7L10 17.5 3 13.5v-7l7-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M10 10l7-3.5M10 10v7.5M10 10L3 6.5" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.6" />
      </svg>
    ),
  },
];

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col flex-1">
      {/* ── Hero + Product Preview ───────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-zinc-800/80 bg-grid-pattern">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 0%, rgba(59,130,246,0.16), transparent 70%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
              Corrective Retrieval-Augmented Generation (CRAG)
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
              An AI knowledge base that{" "}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400 bg-clip-text text-transparent">
                verifies every answer
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-zinc-400 leading-relaxed">
              Upload technical docs, reports, and notes into isolated team workspaces.
              DocuMind retrieves with hybrid search, grades document relevance, rewrites
              ambiguous queries, and grounds responses with clickable source citations.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {user ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-colors"
                >
                  Open Workspaces
                  <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3.5 8h9M9 4.5L12.5 8 9 11.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-500 transition-colors"
                  >
                    Create Free Workspace
                    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M3.5 8h9M9 4.5L12.5 8 9 11.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center rounded-xl border border-zinc-700/80 bg-zinc-900/70 px-6 py-3 text-sm font-medium text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800 transition-colors"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* ── Structured Workspace Window Preview ──────────────────────── */}
          <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-zinc-800 bg-[#111114] shadow-2xl shadow-black/60 overflow-hidden">
            {/* Window Chrome */}
            <div className="flex items-center justify-between border-b border-zinc-800/80 bg-zinc-950/80 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-0.5 text-[11px] font-mono text-zinc-400">
                documind / engineering-handbook / chat
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                CRAG Engine Ready
              </div>
            </div>

            {/* Split Mockup Body */}
            <div className="grid md:grid-cols-12">
              {/* Left Sidebar Mockup */}
              <div className="hidden md:block md:col-span-4 border-r border-zinc-800/80 bg-zinc-950/40 p-4 space-y-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                    Indexed Corpus (3 files)
                  </p>
                  <div className="space-y-1.5">
                    {[
                      { name: "architecture-v2.pdf", chunks: "48 chunks", badge: "PDF" },
                      { name: "api-security.md", chunks: "19 chunks", badge: "MD" },
                      { name: "onboarding-q4.docx", chunks: "31 chunks", badge: "DOC" },
                    ].map((doc) => (
                      <div
                        key={doc.name}
                        className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-900/60 px-2.5 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-mono font-semibold text-blue-400">
                            {doc.badge}
                          </span>
                          <span className="truncate text-xs text-zinc-300">{doc.name}</span>
                        </div>
                        <span className="text-[10px] text-zinc-500 shrink-0 ml-2">
                          {doc.chunks}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Execution Trace
                  </p>
                  <div className="space-y-1.5 text-[11px] font-mono">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>1. Hybrid RRF</span>
                      <span className="text-zinc-500">20 hits</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>2. Cross-Encoder</span>
                      <span className="text-zinc-500">top 4</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-400">
                      <span>3. Relevance Grade</span>
                      <span>PASS</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Chat Preview */}
              <div className="md:col-span-8 p-5 space-y-4">
                <div className="flex justify-end">
                  <div className="rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-2.5 text-xs sm:text-sm text-white max-w-md">
                    How is multi-tenant isolation enforced in vector retrieval?
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-[10px] font-bold text-white">
                    AI
                  </div>
                  <div className="space-y-3 flex-1 min-w-0">
                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                      Every document chunk is stored with a mandatory{" "}
                      <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-[11px] font-mono text-blue-300">
                        tenant_id
                      </code>{" "}
                      payload index in Qdrant and a workspace-scoped BM25 registry. Queries
                      apply a strict metadata filter before scoring so vectors from other
                      workspaces are never surfaced.
                    </p>

                    <div className="grid sm:grid-cols-2 gap-2">
                      <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-medium text-emerald-400 truncate">
                            architecture-v2.pdf
                          </span>
                          <span className="font-mono text-zinc-500">94%</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 line-clamp-2">
                          Tenant isolation uses Qdrant KEYWORD payload filtering on tenant_id...
                        </p>
                      </div>
                      <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-medium text-emerald-400 truncate">
                            api-security.md
                          </span>
                          <span className="font-mono text-zinc-500">88%</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 line-clamp-2">
                          Workspace membership is verified via JWT dependency prior to query...
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-400">
                        Grounded
                      </span>
                      <span className="rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-0.5 text-zinc-400 font-mono">
                        412ms
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works Pipeline ────────────────────────────────────────── */}
      <section className="border-b border-zinc-800/80 bg-[#09090b] py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                Architecture
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight">
                How the self-correcting pipeline works
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              Instead of blindly passing top-k chunks to an LLM, DocuMind grades every
              retrieval and self-corrects before generating.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-5 hover:border-zinc-700 transition-colors"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-400">
                      STEP {item.step}
                    </span>
                    <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-mono text-zinc-400">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Capabilities Grid ────────────────────────────────────────────── */}
      <section className="py-20 bg-[#0b0b0f]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Structured for teams and production workflows
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.title}
                className="rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-6 hover:border-zinc-700 hover:bg-zinc-900/70 transition-all"
              >
                <div
                  className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border ${cap.accent}`}
                >
                  {cap.icon}
                </div>
                <h3 className="text-sm font-semibold text-white">{cap.title}</h3>
                <p className="mt-2 text-xs text-zinc-400 leading-relaxed">{cap.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="mt-auto border-t border-zinc-800/80 bg-[#09090b] py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-300">DocuMind</span>
            <span>·</span>
            <span>Agentic CRAG Knowledge Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>FastAPI</span>
            <span>·</span>
            <span>LangGraph</span>
            <span>·</span>
            <span>Qdrant</span>
            <span>·</span>
            <span>PostgreSQL</span>
            <span>·</span>
            <span>Next.js 16</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
