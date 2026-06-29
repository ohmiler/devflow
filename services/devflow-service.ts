import {
  demoActivities,
  demoMembers,
  demoProjects,
  demoSettings,
  demoTasks,
} from "@/constants/demo-data";
import { currentSeedVersion, storageKeys } from "@/constants/storage";
import type {
  Activity,
  InviteMemberFormValues,
  Project,
  ProjectFormValues,
  Settings,
  Task,
  TaskFormValues,
  TeamMember,
} from "@/types";
import { createId } from "@/utils/id";
import { readFromStorage, writeToStorage } from "./local-storage";

export interface DevFlowWorkspace {
  projects: Project[];
  tasks: Task[];
  members: TeamMember[];
  activities: Activity[];
  settings: Settings;
  seededAt: string;
}

export function createSeedWorkspace(): DevFlowWorkspace {
  return {
    projects: demoProjects,
    tasks: demoTasks,
    members: demoMembers,
    activities: demoActivities,
    settings: demoSettings,
    seededAt: new Date().toISOString(),
  };
}

function activity(label: string, detail: string, type: Activity["type"]): Activity {
  return {
    id: createId("activity"),
    label,
    detail,
    type,
    createdAt: new Date().toISOString(),
  };
}

function save(workspace: DevFlowWorkspace): DevFlowWorkspace {
  writeToStorage(storageKeys.workspace, workspace);
  writeToStorage(storageKeys.seedVersion, currentSeedVersion);
  return workspace;
}

export const devflowService = {
  loadWorkspace(): DevFlowWorkspace {
    const seedVersion = readFromStorage<string | null>(
      storageKeys.seedVersion,
      null,
    );
    const existing = readFromStorage<DevFlowWorkspace | null>(
      storageKeys.workspace,
      null,
    );

    if (existing && seedVersion === currentSeedVersion) {
      return existing;
    }

    return save(createSeedWorkspace());
  },

  saveWorkspace(workspace: DevFlowWorkspace): DevFlowWorkspace {
    return save(workspace);
  },

  resetWorkspace(): DevFlowWorkspace {
    return save(createSeedWorkspace());
  },

  createProject(
    workspace: DevFlowWorkspace,
    values: ProjectFormValues,
  ): DevFlowWorkspace {
    const project: Project = {
      id: createId("project"),
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      createdAt: new Date().toISOString(),
    };

    return save({
      ...workspace,
      projects: [project, ...workspace.projects],
      activities: [
        activity("Project created", `${project.title} was added.`, "project"),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  updateProject(
    workspace: DevFlowWorkspace,
    projectId: string,
    values: ProjectFormValues,
  ): DevFlowWorkspace {
    const project = workspace.projects.find((item) => item.id === projectId);

    return save({
      ...workspace,
      projects: workspace.projects.map((item) =>
        item.id === projectId ? { ...item, ...values } : item,
      ),
      activities: [
        activity(
          "Project updated",
          `${project?.title ?? "A project"} was updated.`,
          "project",
        ),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  deleteProject(
    workspace: DevFlowWorkspace,
    projectId: string,
  ): DevFlowWorkspace {
    const project = workspace.projects.find((item) => item.id === projectId);

    return save({
      ...workspace,
      projects: workspace.projects.filter((item) => item.id !== projectId),
      tasks: workspace.tasks.filter((task) => task.projectId !== projectId),
      activities: [
        activity(
          "Project deleted",
          `${project?.title ?? "A project"} and its tasks were removed.`,
          "project",
        ),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  createTask(
    workspace: DevFlowWorkspace,
    values: TaskFormValues,
  ): DevFlowWorkspace {
    const task: Task = {
      id: createId("task"),
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate,
      projectId: values.projectId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return save({
      ...workspace,
      tasks: [task, ...workspace.tasks],
      activities: [
        activity("Task created", `${task.title} was added.`, "task"),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  updateTask(
    workspace: DevFlowWorkspace,
    taskId: string,
    values: TaskFormValues,
  ): DevFlowWorkspace {
    const task = workspace.tasks.find((item) => item.id === taskId);

    return save({
      ...workspace,
      tasks: workspace.tasks.map((item) =>
        item.id === taskId
          ? { ...item, ...values, updatedAt: new Date().toISOString() }
          : item,
      ),
      activities: [
        activity("Task updated", `${task?.title ?? "A task"} was updated.`, "task"),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  deleteTask(workspace: DevFlowWorkspace, taskId: string): DevFlowWorkspace {
    const task = workspace.tasks.find((item) => item.id === taskId);

    return save({
      ...workspace,
      tasks: workspace.tasks.filter((item) => item.id !== taskId),
      activities: [
        activity("Task deleted", `${task?.title ?? "A task"} was removed.`, "task"),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  completeTask(workspace: DevFlowWorkspace, taskId: string): DevFlowWorkspace {
    const task = workspace.tasks.find((item) => item.id === taskId);

    return save({
      ...workspace,
      tasks: workspace.tasks.map((item) =>
        item.id === taskId
          ? { ...item, status: "done", updatedAt: new Date().toISOString() }
          : item,
      ),
      activities: [
        activity(
          "Task completed",
          `${task?.title ?? "A task"} was marked complete.`,
          "task",
        ),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  inviteMember(
    workspace: DevFlowWorkspace,
    values: InviteMemberFormValues,
  ): DevFlowWorkspace {
    const colors = [
      "bg-emerald-600",
      "bg-blue-600",
      "bg-fuchsia-600",
      "bg-amber-600",
      "bg-rose-600",
    ];
    const member: TeamMember = {
      id: createId("member"),
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      role: values.role,
      status: "invited",
      avatarColor: colors[workspace.members.length % colors.length],
      joinedAt: new Date().toISOString(),
    };

    return save({
      ...workspace,
      members: [member, ...workspace.members],
      activities: [
        activity(
          "Member invited",
          `${member.name} was invited as ${member.role}.`,
          "team",
        ),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },

  saveSettings(
    workspace: DevFlowWorkspace,
    settings: Settings,
  ): DevFlowWorkspace {
    return save({
      ...workspace,
      settings,
      activities: [
        activity("Settings saved", "Workspace preferences were updated.", "settings"),
        ...workspace.activities,
      ].slice(0, 12),
    });
  },
};
