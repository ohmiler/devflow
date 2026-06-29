import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center bg-zinc-50 px-6 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="max-w-md text-center">
        <p className="text-sm font-medium text-emerald-600">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
          The route you opened does not exist in DevFlow.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <ArrowLeft className="size-4" />
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
