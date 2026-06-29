"use client";

import {
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  Plus,
  Timer,
  Users,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/hooks/use-auth";
import { useDevFlow } from "@/hooks/use-devflow";
import { relativeDate } from "@/utils/date";

const quickActions = [
  {
    href: "/projects",
    label: "Create project",
    description: "Open the project board and add a new initiative.",
    icon: FolderKanban,
  },
  {
    href: "/tasks",
    label: "Create task",
    description: "Plan work with priority, due date, and project context.",
    icon: ClipboardList,
  },
  {
    href: "/team",
    label: "Invite member",
    description: "Add a teammate to the local frontend roster.",
    icon: Users,
  },
];

export function DashboardView() {
  const { user } = useAuth();
  const { hydrated, projects, tasks, activities } = useDevFlow();

  if (!hydrated) {
    return <PageSkeleton />;
  }

  const completedTasks = tasks.filter((task) => task.status === "done").length;
  const pendingTasks = tasks.length - completedTasks;
  const activeProjects = projects.filter((project) => project.status === "active");

  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      detail: `${activeProjects.length} active`,
      icon: FolderKanban,
    },
    {
      label: "Total Tasks",
      value: tasks.length,
      detail: "Across all projects",
      icon: ClipboardList,
    },
    {
      label: "Completed Tasks",
      value: completedTasks,
      detail: `${Math.round((completedTasks / Math.max(tasks.length, 1)) * 100)}% done`,
      icon: CheckCircle2,
    },
    {
      label: "Pending Tasks",
      value: pendingTasks,
      detail: "Todo and in progress",
      icon: Timer,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Monitor project health, task progress, and recent workspace changes from one place."
        action={
          <Link
            href="/projects"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white shadow-sm shadow-zinc-950/10 transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="size-4" />
            New project
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.label}>
              <CardBody>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-100">
                      {stat.value}
                    </p>
                  </div>
                  <div className="grid size-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    <Icon className="size-5" />
                  </div>
                </div>
                <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
                  {stat.detail}
                </p>
              </CardBody>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
                  Recent activity
                </h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Latest changes written to localStorage.
                </p>
              </div>
              <Badge>Live local</Badge>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {activities.slice(0, 6).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start justify-between gap-4 p-5"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {activity.label}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                      {activity.detail}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-zinc-400">
                    {relativeDate(activity.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-100">
              Quick actions
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Jump into common workflows.
            </p>
          </CardHeader>
          <CardBody className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex gap-3 rounded-lg border border-zinc-200 p-3 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
                >
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">
                      {action.label}
                    </p>
                    <p className="mt-1 text-sm leading-5 text-zinc-500 dark:text-zinc-400">
                      {action.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
