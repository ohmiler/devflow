import type { Activity, Project, Settings, Task, TeamMember } from "@/types";

const now = new Date();

function daysFromNow(days: number): string {
  const date = new Date(now);
  date.setDate(now.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export const demoProjects: Project[] = [
  {
    id: "project-portal",
    title: "Developer Portal",
    description: "Centralize documentation, onboarding, and service ownership.",
    status: "active",
    createdAt: daysFromNow(-18),
  },
  {
    id: "project-observability",
    title: "Observability Upgrade",
    description: "Improve tracing, alerts, and release health dashboards.",
    status: "planned",
    createdAt: daysFromNow(-9),
  },
  {
    id: "project-mobile",
    title: "Mobile Release Track",
    description: "Coordinate QA, beta feedback, and app store readiness.",
    status: "paused",
    createdAt: daysFromNow(-31),
  },
];

export const demoTasks: Task[] = [
  {
    id: "task-api-docs",
    title: "Publish API quickstart",
    description: "Write the first-run guide for internal service consumers.",
    priority: "high",
    status: "in-progress",
    dueDate: daysFromNow(3),
    projectId: "project-portal",
    createdAt: daysFromNow(-7),
    updatedAt: daysFromNow(-1),
  },
  {
    id: "task-alerts",
    title: "Audit critical alert routes",
    description: "Map alert ownership and remove duplicate notification rules.",
    priority: "critical",
    status: "todo",
    dueDate: daysFromNow(1),
    projectId: "project-observability",
    createdAt: daysFromNow(-4),
    updatedAt: daysFromNow(-4),
  },
  {
    id: "task-components",
    title: "Harden shared table component",
    description: "Add empty, loading, and keyboard interaction states.",
    priority: "medium",
    status: "done",
    dueDate: daysFromNow(-2),
    projectId: "project-portal",
    createdAt: daysFromNow(-12),
    updatedAt: daysFromNow(-2),
  },
  {
    id: "task-beta",
    title: "Collect beta crash reports",
    description: "Summarize recurring crash signatures from the mobile beta.",
    priority: "medium",
    status: "todo",
    dueDate: daysFromNow(6),
    projectId: "project-mobile",
    createdAt: daysFromNow(-5),
    updatedAt: daysFromNow(-5),
  },
];

export const demoMembers: TeamMember[] = [
  {
    id: "member-ada",
    name: "Ada Lovelace",
    email: "ada@devflow.local",
    role: "Owner",
    status: "active",
    avatarColor: "bg-zinc-950",
    joinedAt: daysFromNow(-120),
  },
  {
    id: "member-grace",
    name: "Grace Hopper",
    email: "grace@devflow.local",
    role: "Engineering",
    status: "active",
    avatarColor: "bg-emerald-600",
    joinedAt: daysFromNow(-90),
  },
  {
    id: "member-alan",
    name: "Alan Turing",
    email: "alan@devflow.local",
    role: "QA",
    status: "active",
    avatarColor: "bg-blue-600",
    joinedAt: daysFromNow(-61),
  },
  {
    id: "member-katherine",
    name: "Katherine Johnson",
    email: "katherine@devflow.local",
    role: "Product",
    status: "invited",
    avatarColor: "bg-amber-600",
    joinedAt: daysFromNow(-3),
  },
];

export const demoActivities: Activity[] = [
  {
    id: "activity-1",
    label: "Task completed",
    detail: "Harden shared table component was moved to done.",
    createdAt: daysFromNow(-1),
    type: "task",
  },
  {
    id: "activity-2",
    label: "Project created",
    detail: "Observability Upgrade was added to the roadmap.",
    createdAt: daysFromNow(-4),
    type: "project",
  },
  {
    id: "activity-3",
    label: "Member invited",
    detail: "Katherine Johnson was invited as Product.",
    createdAt: daysFromNow(-3),
    type: "team",
  },
];

export const demoSettings: Settings = {
  profileName: "Ada Lovelace",
  profileEmail: "ada@devflow.local",
  notifications: {
    productUpdates: true,
    taskReminders: true,
    weeklyDigest: false,
  },
  theme: "system",
  language: "en",
};
