import type { ReactNode } from "react";

interface AuthPanelProps {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthPanel({
  title,
  description,
  children,
  footer,
}: AuthPanelProps) {
  return (
    <main className="grid min-h-svh bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100 lg:grid-cols-[1fr_34rem]">
      <section className="hidden min-h-svh flex-col justify-between bg-zinc-950 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-lg bg-white text-sm font-bold text-zinc-950">
            DF
          </div>
          <div>
            <p className="text-sm font-semibold">DevFlow</p>
            <p className="text-xs text-zinc-400">Developer project management</p>
          </div>
        </div>
        <div className="max-w-xl">
          <p className="text-sm font-medium text-emerald-300">Local-first SaaS</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight">
            Keep delivery work visible from idea to release.
          </h1>
          <p className="mt-5 text-base leading-7 text-zinc-300">
            Track projects, tasks, team capacity, and workspace preferences in a
            fast frontend-only dashboard built for repeatable QA flows.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-sm text-zinc-300">
          <div>
            <p className="text-2xl font-semibold text-white">4</p>
            <p className="mt-1">Core modules</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">0</p>
            <p className="mt-1">Backend calls</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">100%</p>
            <p className="mt-1">Browser stored</p>
          </div>
        </div>
      </section>
      <section className="flex min-h-svh items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-lg bg-zinc-950 text-sm font-bold text-white dark:bg-white dark:text-zinc-950">
                DF
              </div>
              <div>
                <p className="text-sm font-semibold">DevFlow</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Developer project management
                </p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-950/[0.04] dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              {description}
            </p>
            <div className="mt-6">{children}</div>
          </div>
          <div className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {footer}
          </div>
        </div>
      </section>
    </main>
  );
}
