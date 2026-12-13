"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 shadow-sm shadow-blue-500/20 ring-1 ring-white/10">
              <svg className="h-4 w-4 text-white" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1.5L14 5v6l-6 3.5L2 11V5l6-3.5z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 8l6-3M8 8v6.5M8 8L2 5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeOpacity="0.65"
                />
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-white">
                DocuMind
              </span>
              <span className="hidden sm:inline-flex items-center rounded-md border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                CRAG
              </span>
            </div>
          </Link>

          {/* Primary Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                pathname === "/"
                  ? "bg-zinc-800/80 text-white"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
              }`}
            >
              Overview
            </Link>
            {user && (
              <Link
                href="/dashboard"
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  pathname?.startsWith("/dashboard")
                    ? "bg-zinc-800/80 text-white"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                Workspaces
              </Link>
            )}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="md:hidden rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Workspaces
              </Link>
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 pl-1.5 pr-3 py-1">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20 text-[10px] font-semibold text-blue-400">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <span className="text-xs font-medium text-zinc-300 max-w-[140px] truncate">
                  {user.name}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm shadow-blue-600/20 hover:bg-blue-500 transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
