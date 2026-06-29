"use client";

import { LogOut, Menu, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface NavbarProps {
  onMenuClick: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    addToast({
      title: "Signed out",
      description: "Your local session was cleared.",
      tone: "info",
    });
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90 sm:px-6">
      <Button
        size="icon"
        variant="ghost"
        className="lg:hidden"
        onClick={onMenuClick}
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </Button>
      <div className="hidden min-w-0 flex-1 md:block">
        <Breadcrumb />
      </div>
      <div className="ml-auto hidden w-full max-w-xs sm:block">
        <SearchInput placeholder="Search DevFlow" aria-label="Search DevFlow" />
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 text-right sm:flex">
          <div className="grid size-9 place-items-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
            <User className="size-4" />
          </div>
          <div>
            <p className="max-w-32 truncate text-sm font-medium text-zinc-950 dark:text-zinc-100">
              {user?.name ?? "DevFlow User"}
            </p>
            <p className="max-w-32 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {user?.email ?? "local session"}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <LogOut className="size-4" />
        </Button>
      </div>
    </header>
  );
}
