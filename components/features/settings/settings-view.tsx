"use client";

import { Bell, Languages, Moon, RotateCcw, Save, ShieldAlert, User } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  languagePreferences,
  themePreferences,
} from "@/constants/options";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CheckboxField, SelectField, TextField } from "@/components/ui/form-fields";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useDevFlow } from "@/hooks/use-devflow";
import { useToast } from "@/hooks/use-toast";
import type { LanguagePreference, Settings, ThemePreference } from "@/types";
import { validateSettingsForm } from "@/utils/validation";

type ProfileField = "profileName" | "profileEmail";

export function SettingsView() {
  const { user, updateUser } = useAuth();
  const { hydrated, settings, saveSettings, resetWorkspace } = useDevFlow();
  const { addToast } = useToast();
  const [values, setValues] = useState<Settings>(settings);
  const [touched, setTouched] = useState<Record<ProfileField, boolean>>({
    profileName: false,
    profileEmail: false,
  });
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (hydrated) {
      setValues(settings);
    }
  }, [hydrated, settings]);

  const validation = useMemo(() => validateSettingsForm(values), [values]);
  const fieldError = (field: ProfileField) =>
    touched[field] ? validation.errors[field] : undefined;

  if (!hydrated) {
    return <PageSkeleton />;
  }

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ profileName: true, profileEmail: true });

    if (!validation.valid) {
      addToast({
        title: "Settings not saved",
        description: "Fix the highlighted profile fields.",
        tone: "error",
      });
      return;
    }

    saveSettings(values);

    if (user) {
      updateUser({
        ...user,
        name: values.profileName,
        email: values.profileEmail,
      });
    }

    addToast({
      title: "Settings saved",
      description: "Your local preferences were updated.",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage profile, notifications, theme, language, and local workspace data."
      />

      <form className="space-y-6" onSubmit={handleSave} noValidate>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                <User className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  Profile
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Used for the local session and dashboard greeting.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardBody className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Name"
              value={values.profileName}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  profileName: event.target.value,
                }))
              }
              onBlur={() =>
                setTouched((current) => ({ ...current, profileName: true }))
              }
              error={fieldError("profileName")}
            />
            <TextField
              label="Email"
              type="email"
              value={values.profileEmail}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  profileEmail: event.target.value,
                }))
              }
              onBlur={() =>
                setTouched((current) => ({ ...current, profileEmail: true }))
              }
              error={fieldError("profileEmail")}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                <Bell className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  Notifications
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Toggle frontend-only notification preferences.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardBody className="grid gap-3 lg:grid-cols-3">
            <CheckboxField
              label="Product updates"
              description="Show release and product change notices."
              checked={values.notifications.productUpdates}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  notifications: {
                    ...current.notifications,
                    productUpdates: event.target.checked,
                  },
                }))
              }
            />
            <CheckboxField
              label="Task reminders"
              description="Surface due date reminders in the workspace."
              checked={values.notifications.taskReminders}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  notifications: {
                    ...current.notifications,
                    taskReminders: event.target.checked,
                  },
                }))
              }
            />
            <CheckboxField
              label="Weekly digest"
              description="Track a weekly summary preference."
              checked={values.notifications.weeklyDigest}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  notifications: {
                    ...current.notifications,
                    weeklyDigest: event.target.checked,
                  },
                }))
              }
            />
          </CardBody>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <Moon className="size-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                    Theme
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Applies after saving settings.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <SelectField
                label="Theme preference"
                value={values.theme}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    theme: event.target.value as ThemePreference,
                  }))
                }
                options={themePreferences}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="grid size-9 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  <Languages className="size-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                    Language
                  </h2>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Stored as a local preference for future localization.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <SelectField
                label="Language"
                value={values.language}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    language: event.target.value as LanguagePreference,
                  }))
                }
                options={languagePreferences}
              />
            </CardBody>
          </Card>
        </div>

        <Card className="border-rose-200 dark:border-rose-900/60">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300">
                <ShieldAlert className="size-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  Danger Zone
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Reset projects, tasks, team members, activity, and settings to demo data.
                </p>
              </div>
            </div>
          </CardHeader>
          <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
              This only affects localStorage in this browser.
            </p>
            <Button
              variant="danger"
              icon={<RotateCcw className="size-4" />}
              onClick={() => setResetOpen(true)}
            >
              Reset demo data
            </Button>
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="lg"
            icon={<Save className="size-4" />}
            disabled={!validation.valid}
          >
            Save settings
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        title="Reset workspace?"
        description="This replaces all local workspace data with the original demo dataset."
        confirmLabel="Reset data"
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetWorkspace();
          setResetOpen(false);
          addToast({
            title: "Demo data restored",
            description: "Projects, tasks, team, and settings were reset.",
          });
        }}
      />
    </div>
  );
}
