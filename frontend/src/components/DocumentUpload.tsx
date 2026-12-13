"use client";

import { useState, useCallback } from "react";
import { uploadDocument } from "@/lib/api";

interface DocumentUploadProps {
  workspaceId: string;
  onUploaded: () => void;
}

export default function DocumentUpload({
  workspaceId,
  onUploaded,
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleUpload = useCallback(
    async (file: File) => {
      setError("");
      setSuccess("");
      setUploading(true);
      try {
        await uploadDocument(workspaceId, file);
        setSuccess(`"${file.name}" uploaded and indexed.`);
        onUploaded();
        setTimeout(() => setSuccess(""), 4000);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [workspaceId, onUploaded]
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    e.target.value = "";
  };

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-all ${
          uploading
            ? "border-blue-500/40 bg-blue-500/5 cursor-wait"
            : dragOver
            ? "border-blue-500 bg-blue-500/10"
            : "border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-900/50"
        }`}
      >
        {uploading ? (
          <>
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Parsing &amp; indexing document...
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">
                Chunking text and generating dense + sparse vectors
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                <path
                  d="M4 13.5v1.5A2 2 0 0 0 6 17h8a2 2 0 0 0 2-2v-1.5M10 12.5V3.5M6.5 7L10 3.5 13.5 7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-200">
                {dragOver ? (
                  "Drop file to upload"
                ) : (
                  <>
                    Drag &amp; drop a document, or{" "}
                    <span className="text-blue-400 hover:text-blue-300">
                      browse files
                    </span>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Supports PDF, DOCX, Markdown, and TXT up to 20 MB
              </p>
            </div>
          </>
        )}

        <input
          type="file"
          accept=".pdf,.docx,.md,.txt"
          onChange={onFileChange}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {error && (
        <div className="mt-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-400">
          {success}
        </div>
      )}
    </div>
  );
}
