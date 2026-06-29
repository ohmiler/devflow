"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function labelFromSegment(segment: string): string {
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav
      className="flex items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400"
      aria-label="Breadcrumb"
    >
      <Link
        href="/dashboard"
        className="rounded-md p-1 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        aria-label="Dashboard"
      >
        <Home className="size-4" />
      </Link>
      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}`;
        const isLast = index === segments.length - 1;

        return (
          <span key={href} className="flex items-center gap-1">
            <ChevronRight className="size-4" aria-hidden="true" />
            {isLast ? (
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {labelFromSegment(segment)}
              </span>
            ) : (
              <Link
                href={href}
                className="rounded-md px-1 py-0.5 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                {labelFromSegment(segment)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
