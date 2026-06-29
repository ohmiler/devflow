"use client";

import {
  AlertCircle,
  CheckCircle2,
  Info,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { cn } from "@/utils/cn";
import { createId } from "@/utils/id";

type ToastTone = "success" | "error" | "info";

interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
}

interface ToastContextValue {
  addToast: (toast: ToastInput) => void;
  removeToast: (id: string) => void;
}

const toneMeta: Record<
  ToastTone,
  { icon: LucideIcon; className: string; iconClassName: string }
> = {
  success: {
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-950",
    iconClassName: "text-emerald-600",
  },
  error: {
    icon: AlertCircle,
    className: "border-rose-200 bg-rose-50 text-rose-950",
    iconClassName: "text-rose-600",
  },
  info: {
    icon: Info,
    className: "border-blue-200 bg-blue-50 text-blue-950",
    iconClassName: "text-blue-600",
  },
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((items) => items.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, description, tone = "success" }: ToastInput) => {
      const id = createId("toast");
      setToasts((items) =>
        [{ id, title, description, tone }, ...items].slice(0, 4),
      );
      window.setTimeout(() => removeToast(id), 3600);
    },
    [removeToast],
  );

  const value = useMemo(
    () => ({
      addToast,
      removeToast,
    }),
    [addToast, removeToast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-3">
        {toasts.map((toast) => {
          const meta = toneMeta[toast.tone];
          const Icon = meta.icon;

          return (
            <div
              key={toast.id}
              className={cn(
                "rounded-lg border p-4 shadow-lg shadow-zinc-950/10 transition-all",
                meta.className,
              )}
              role="status"
            >
              <div className="flex items-start gap-3">
                <Icon className={cn("mt-0.5 size-5", meta.iconClassName)} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-1 text-sm opacity-80">{toast.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
                  onClick={() => removeToast(toast.id)}
                  aria-label="Dismiss notification"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
}
