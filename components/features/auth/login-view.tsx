"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { PublicOnlyRoute } from "@/components/auth/public-only-route";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-fields";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { LoginFormValues } from "@/types";
import { validateLoginForm } from "@/utils/validation";

type LoginField = keyof LoginFormValues;

export function LoginView() {
  const [values, setValues] = useState<LoginFormValues>({
    email: "",
    password: "",
  });
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<LoginField, boolean>>({
    email: false,
    password: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const router = useRouter();
  const { login } = useAuth();
  const { addToast } = useToast();

  const validation = useMemo(() => validateLoginForm(values), [values]);

  const updateValue = (field: LoginField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const fieldError = (field: LoginField) =>
    touched[field] ? validation.errors[field] : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ email: true, password: true });

    if (!validation.valid) {
      return;
    }

    setSubmitting(true);
    login(values, rememberMe);
    addToast({
      title: "Welcome back",
      description: "You are now signed in to DevFlow.",
    });

    const next =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("next")
        : null;

    router.push(next || "/dashboard");
  };

  return (
    <PublicOnlyRoute>
      <AuthPanel
        title="Sign in"
        description="Use any valid email and password to open your local workspace."
        footer={
          <>
            New to DevFlow?{" "}
            <Link
              href="/register"
              className="font-medium text-zinc-950 underline-offset-4 hover:underline dark:text-zinc-100"
            >
              Create an account
            </Link>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Email"
            type="email"
            value={values.email}
            onChange={(event) => updateValue("email", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, email: true }))}
            placeholder="you@company.com"
            error={fieldError("email")}
            icon={<Mail className="size-4" />}
            autoComplete="email"
          />
          <TextField
            label="Password"
            type={showPassword ? "text" : "password"}
            value={values.password}
            onChange={(event) => updateValue("password", event.target.value)}
            onBlur={() =>
              setTouched((current) => ({ ...current, password: true }))
            }
            placeholder="Enter your password"
            error={fieldError("password")}
            icon={<Lock className="size-4" />}
            autoComplete="current-password"
            trailing={
              <button
                type="button"
                className="rounded-md p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
          />
          <div className="flex items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="size-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
              />
              Remember me
            </label>
            <button
              type="button"
              className="text-sm font-medium text-zinc-950 underline-offset-4 transition hover:underline dark:text-zinc-100"
              onClick={() =>
                addToast({
                  title: "Reset link simulated",
                  description: "No email was sent because DevFlow has no backend.",
                  tone: "info",
                })
              }
            >
              Forgot password?
            </button>
          </div>
          <Button
            className="w-full"
            type="submit"
            size="lg"
            disabled={!validation.valid || submitting}
            icon={<ArrowRight className="size-4" />}
          >
            {submitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </AuthPanel>
    </PublicOnlyRoute>
  );
}
