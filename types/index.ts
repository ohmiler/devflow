export type ProjectStatus = "planned" | "active" | "paused" | "completed";

export type TaskPriority = "low" | "medium" | "high" | "critical";

export type TaskStatus = "todo" | "in-progress" | "done";

export type TeamRole = "Owner" | "Engineering" | "Design" | "QA" | "Product";

export type ThemePreference = "system" | "light" | "dark";

export type LanguagePreference = "en" | "es" | "fr" | "de";

export interface User {
  id: string;
  name: string;
  email: string;
  rememberMe: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: "active" | "invited";
  avatarColor: string;
  joinedAt: string;
}

export interface Activity {
  id: string;
  label: string;
  detail: string;
  createdAt: string;
  type: "project" | "task" | "team" | "settings" | "auth";
}

export interface Settings {
  profileName: string;
  profileEmail: string;
  notifications: {
    productUpdates: boolean;
    taskReminders: boolean;
    weeklyDigest: boolean;
  };
  theme: ThemePreference;
  language: LanguagePreference;
}

export interface ValidationResult<T extends string = string> {
  valid: boolean;
  errors: Partial<Record<T, string>>;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues extends LoginFormValues {
  name: string;
  confirmPassword: string;
}

export interface ProjectFormValues {
  title: string;
  description: string;
  status: ProjectStatus;
}

export interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  projectId: string;
}

export interface InviteMemberFormValues {
  name: string;
  email: string;
  role: TeamRole;
}
