"use client";

import { AuthProvider } from "@/components/providers/auth-provider";
import { DevFlowProvider } from "@/components/providers/devflow-provider";
import { ToastProvider } from "@/components/providers/toast-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <DevFlowProvider>{children}</DevFlowProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
