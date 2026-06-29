"use client";

import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { PublicOnlyRoute } from "@/components/auth/public-only-route";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-fields";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import type { RegisterFormValues } from "@/types";
import { validateRegisterForm } from "@/utils/validation";

type RegisterField = keyof RegisterFormValues;

export function RegisterView() {
  const [values, setValues] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState<Record<RegisterField, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const router = useRouter();
  const { register } = useAuth();
  const { addToast } = useToast();

  const validation = useMemo(() => validateRegisterForm(values), [values]);

  const updateValue = (field: RegisterField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const fieldError = (field: RegisterField) =>
    touched[field] ? validation.errors[field] : undefined;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (!validation.valid) {
      return;
    }

    setSubmitting(true);
    register(values);
    addToast({
      title: "Account created",
      description: "Your DevFlow workspace is ready.",
    });
    router.push("/dashboard");
  };

  return (
    <PublicOnlyRoute>
      <AuthPanel
        title="Create account"
        description="Register locally and start with seeded project data."
        footer={
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-zinc-950 underline-offset-4 hover:underline dark:text-zinc-100"
            >
              Sign in
            </Link>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Name"
            value={values.name}
            onChange={(event) => updateValue("name", event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, name: true }))}
            placeholder="Ada Lovelace"
            error={fieldError("name")}
            icon={<User className="size-4" />}
            autoComplete="name"
          />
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
            placeholder="At least 8 characters"
            error={fieldError("password")}
            icon={<Lock className="size-4" />}
            autoComplete="new-password"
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
          <TextField
            label="Confirm password"
            type={showPassword ? "text" : "password"}
            value={values.confirmPassword}
            onChange={(event) =>
              updateValue("confirmPassword", event.target.value)
            }
            onBlur={() =>
              setTouched((current) => ({ ...current, confirmPassword: true }))
            }
            placeholder="Repeat password"
            error={fieldError("confirmPassword")}
            icon={<Lock className="size-4" />}
            autoComplete="new-password"
          />
          <Button
            className="w-full"
            type="submit"
            size="lg"
            disabled={!validation.valid || submitting}
            icon={<ArrowRight className="size-4" />}
          >
            {submitting ? "Creating..." : "Create account"}
          </Button>
        </form>
      </AuthPanel>
    </PublicOnlyRoute>
  );
}
