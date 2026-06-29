"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { demoSettings } from "@/constants/demo-data";
import {
  devflowService,
  type DevFlowWorkspace,
} from "@/services/devflow-service";
import type {
  InviteMemberFormValues,
  Project,
  ProjectFormValues,
  Settings,
  Task,
  TaskFormValues,
  TeamMember,
} from "@/types";

interface DevFlowContextValue {
  hydrated: boolean;
  projects: Project[];
  tasks: Task[];
  members: TeamMember[];
  activities: DevFlowWorkspace["activities"];
  settings: Settings;
  createProject: (values: ProjectFormValues) => void;
  updateProject: (projectId: string, values: ProjectFormValues) => void;
  deleteProject: (projectId: string) => void;
  createTask: (values: TaskFormValues) => void;
  updateTask: (taskId: string, values: TaskFormValues) => void;
  deleteTask: (taskId: string) => void;
  completeTask: (taskId: string) => void;
  inviteMember: (values: InviteMemberFormValues) => void;
  saveSettings: (settings: Settings) => void;
  resetWorkspace: () => void;
}

const DevFlowContext = createContext<DevFlowContextValue | undefined>(
  undefined,
);

export function DevFlowProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<DevFlowWorkspace | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWorkspace(devflowService.loadWorkspace());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!workspace?.settings.theme || typeof window === "undefined") {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      const shouldUseDark =
        workspace.settings.theme === "dark" ||
        (workspace.settings.theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", shouldUseDark);
    };

    applyTheme();
    media.addEventListener("change", applyTheme);

    return () => media.removeEventListener("change", applyTheme);
  }, [workspace?.settings.theme]);

  const updateWorkspace = useCallback(
    (producer: (current: DevFlowWorkspace) => DevFlowWorkspace) => {
      setWorkspace((current) => {
        if (!current) {
          return current;
        }

        return producer(current);
      });
    },
    [],
  );

  const createProject = useCallback(
    (values: ProjectFormValues) =>
      updateWorkspace((current) => devflowService.createProject(current, values)),
    [updateWorkspace],
  );

  const updateProject = useCallback(
    (projectId: string, values: ProjectFormValues) =>
      updateWorkspace((current) =>
        devflowService.updateProject(current, projectId, values),
      ),
    [updateWorkspace],
  );

  const deleteProject = useCallback(
    (projectId: string) =>
      updateWorkspace((current) => devflowService.deleteProject(current, projectId)),
    [updateWorkspace],
  );

  const createTask = useCallback(
    (values: TaskFormValues) =>
      updateWorkspace((current) => devflowService.createTask(current, values)),
    [updateWorkspace],
  );

  const updateTask = useCallback(
    (taskId: string, values: TaskFormValues) =>
      updateWorkspace((current) =>
        devflowService.updateTask(current, taskId, values),
      ),
    [updateWorkspace],
  );

  const deleteTask = useCallback(
    (taskId: string) =>
      updateWorkspace((current) => devflowService.deleteTask(current, taskId)),
    [updateWorkspace],
  );

  const completeTask = useCallback(
    (taskId: string) =>
      updateWorkspace((current) => devflowService.completeTask(current, taskId)),
    [updateWorkspace],
  );

  const inviteMember = useCallback(
    (values: InviteMemberFormValues) =>
      updateWorkspace((current) => devflowService.inviteMember(current, values)),
    [updateWorkspace],
  );

  const saveSettings = useCallback(
    (settings: Settings) =>
      updateWorkspace((current) => devflowService.saveSettings(current, settings)),
    [updateWorkspace],
  );

  const resetWorkspace = useCallback(() => {
    setWorkspace(devflowService.resetWorkspace());
  }, []);

  const value = useMemo<DevFlowContextValue>(
    () => ({
      hydrated,
      projects: workspace?.projects ?? [],
      tasks: workspace?.tasks ?? [],
      members: workspace?.members ?? [],
      activities: workspace?.activities ?? [],
      settings: workspace?.settings ?? demoSettings,
      createProject,
      updateProject,
      deleteProject,
      createTask,
      updateTask,
      deleteTask,
      completeTask,
      inviteMember,
      saveSettings,
      resetWorkspace,
    }),
    [
      completeTask,
      createProject,
      createTask,
      deleteProject,
      deleteTask,
      hydrated,
      inviteMember,
      resetWorkspace,
      saveSettings,
      updateProject,
      updateTask,
      workspace?.activities,
      workspace?.members,
      workspace?.projects,
      workspace?.settings,
      workspace?.tasks,
    ],
  );

  return (
    <DevFlowContext.Provider value={value}>{children}</DevFlowContext.Provider>
  );
}

export function useDevFlow() {
  const context = useContext(DevFlowContext);

  if (!context) {
    throw new Error("useDevFlow must be used within DevFlowProvider.");
  }

  return context;
}
