"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { useAuth } from "@/hooks/use-auth";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { hydrated, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [hydrated, isAuthenticated, pathname, router]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-svh bg-zinc-50 p-6 dark:bg-zinc-950">
        <PageSkeleton />
      </div>
    );
  }

  return children;
}
