"use client";

import {
  ArrowUpDown,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Filter,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  taskPriorities,
  taskPriorityTone,
  taskStatuses,
  taskStatusTone,
} from "@/constants/options";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  SelectField,
  TextareaField,
  TextField,
} from "@/components/ui/form-fields";
import { PageSkeleton } from "@/components/ui/loading-skeleton";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { useDevFlow } from "@/hooks/use-devflow";
import { useToast } from "@/hooks/use-toast";
import type {
  Project,
  Task,
  TaskFormValues,
  TaskPriority,
  TaskStatus,
} from "@/types";
import { formatDate, isOverdue, relativeDate } from "@/utils/date";
import { validateTaskForm } from "@/utils/validation";

type StatusFilter = "all" | TaskStatus;
type PriorityFilter = "all" | TaskPriority;
type SortKey = "dueDate" | "priority" | "status" | "title";

const priorityRank: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function createEmptyTask(projects: Project[]): TaskFormValues {
  return {
    title: "",
    description: "",
    priority: "medium",
    status: "todo",
    dueDate: "",
    projectId: projects[0]?.id ?? "",
  };
}

export function TasksView() {
  const {
    hydrated,
    projects,
    tasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
  } = useDevFlow();
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [priority, setPriority] = useState<PriorityFilter>("all");
  const [projectId, setProjectId] = useState("all");
  const [sort, setSort] = useState<SortKey>("dueDate");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const projectName = useMemo(() => {
    return new Map(projects.map((project) => [project.id, project.title]));
  }, [projects]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tasks
      .filter((task) => {
        const matchesQuery =
          !normalizedQuery ||
          task.title.toLowerCase().includes(normalizedQuery) ||
          task.description.toLowerCase().includes(normalizedQuery) ||
          (projectName.get(task.projectId) ?? "")
            .toLowerCase()
            .includes(normalizedQuery);
        const matchesStatus = status === "all" || task.status === status;
        const matchesPriority =
          priority === "all" || task.priority === priority;
        const matchesProject = projectId === "all" || task.projectId === projectId;

        return (
          matchesQuery && matchesStatus && matchesPriority && matchesProject
        );
      })
      .sort((a, b) => {
        if (sort === "priority") {
          return priorityRank[a.priority] - priorityRank[b.priority];
        }

        if (sort === "status") {
          return a.status.localeCompare(b.status);
        }

        if (sort === "title") {
          return a.title.localeCompare(b.title);
        }

        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [priority, projectId, projectName, query, sort, status, tasks]);

  if (!hydrated) {
    return <PageSkeleton />;
  }

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    deleteTask(deleteTarget.id);
    addToast({
      title: "Task deleted",
      description: `${deleteTarget.title} was removed.`,
    });
    setDeleteTarget(null);
  };

  const handleComplete = (task: Task) => {
    completeTask(task.id);
    addToast({
      title: "Task completed",
      description: `${task.title} was moved to done.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Plan work with priority, status, due dates, sorting, and project context."
        action={
          <Button
            icon={<Plus className="size-4" />}
            onClick={openCreate}
            disabled={projects.length === 0}
          >
            Create task
          </Button>
        }
      />

      <Card>
        <CardBody className="space-y-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tasks or projects"
              aria-label="Search tasks"
              className="xl:max-w-sm"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:ml-auto">
              <label className="flex items-center gap-2">
                <Filter className="size-4 text-zinc-400" />
                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as StatusFilter)
                  }
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
                  aria-label="Filter tasks by status"
                >
                  <option value="all">All status</option>
                  {taskStatuses.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <select
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as PriorityFilter)
                }
                className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
                aria-label="Filter tasks by priority"
              >
                <option value="all">All priority</option>
                {taskPriorities.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <select
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
                className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
                aria-label="Filter tasks by project"
              >
                <option value="all">All projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2">
                <ArrowUpDown className="size-4 text-zinc-400" />
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
                  aria-label="Sort tasks"
                >
                  <option value="dueDate">Due date</option>
                  <option value="priority">Priority</option>
                  <option value="status">Status</option>
                  <option value="title">Title</option>
                </select>
              </label>
            </div>
          </div>
        </CardBody>
      </Card>

      {tasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No tasks yet"
          description={
            projects.length === 0
              ? "Create a project before adding tasks."
              : "Create the first task and attach it to a project."
          }
          action={
            projects.length > 0 ? (
              <Button onClick={openCreate}>Create task</Button>
            ) : null
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No tasks match"
          description="Adjust search, filters, or sort order."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setPriority("all");
                setProjectId("all");
                setSort("dueDate");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="border-b border-zinc-100 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Task</th>
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-5 py-3 font-medium">Priority</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Due</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-zinc-950 dark:text-zinc-100">
                        {task.title}
                      </p>
                      <p className="mt-1 max-w-md truncate text-zinc-500 dark:text-zinc-400">
                        {task.description}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-zinc-600 dark:text-zinc-300">
                      {projectName.get(task.projectId) ?? "Deleted project"}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={taskPriorityTone[task.priority]}>
                        {
                          taskPriorities.find(
                            (option) => option.value === task.priority,
                          )?.label
                        }
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={taskStatusTone[task.status]}>
                        {
                          taskStatuses.find(
                            (option) => option.value === task.status,
                          )?.label
                        }
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-zinc-700 dark:text-zinc-300">
                        {formatDate(task.dueDate)}
                      </div>
                      {isOverdue(task.dueDate) && task.status !== "done" ? (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          Overdue
                        </p>
                      ) : (
                        <p className="mt-1 text-xs text-zinc-400">
                          {relativeDate(task.dueDate)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleComplete(task)}
                          disabled={task.status === "done"}
                          aria-label={`Mark ${task.title} complete`}
                        >
                          <CheckCircle2 className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(task)}
                          aria-label={`Edit ${task.title}`}
                        >
                          <Edit3 className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(task)}
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <TaskFormDialog
        open={formOpen}
        task={editingTask}
        projects={projects}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          if (editingTask) {
            updateTask(editingTask.id, values);
            addToast({
              title: "Task updated",
              description: `${values.title} was saved.`,
            });
          } else {
            createTask(values);
            addToast({
              title: "Task created",
              description: `${values.title} was added.`,
            });
          }
          setFormOpen(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task?"
        description={`Deleting ${deleteTarget?.title ?? "this task"} removes it from localStorage.`}
        confirmLabel="Delete task"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function TaskFormDialog({
  open,
  task,
  projects,
  onClose,
  onSubmit,
}: {
  open: boolean;
  task: Task | null;
  projects: Project[];
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}) {
  const [values, setValues] = useState<TaskFormValues>(() =>
    createEmptyTask(projects),
  );
  const [touched, setTouched] = useState<Record<keyof TaskFormValues, boolean>>({
    title: false,
    description: false,
    priority: false,
    status: false,
    dueDate: false,
    projectId: false,
  });

  useEffect(() => {
    if (open) {
      setValues(
        task
          ? {
              title: task.title,
              description: task.description,
              priority: task.priority,
              status: task.status,
              dueDate: task.dueDate,
              projectId: task.projectId,
            }
          : createEmptyTask(projects),
      );
      setTouched({
        title: false,
        description: false,
        priority: false,
        status: false,
        dueDate: false,
        projectId: false,
      });
    }
  }, [open, projects, task]);

  const validation = useMemo(() => validateTaskForm(values), [values]);
  const fieldError = (field: keyof TaskFormValues) =>
    touched[field] ? validation.errors[field] : undefined;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      title: true,
      description: true,
      priority: true,
      status: true,
      dueDate: true,
      projectId: true,
    });

    if (validation.valid) {
      onSubmit(values);
    }
  };

  return (
    <Modal
      open={open}
      title={task ? "Edit task" : "Create task"}
      description="Tasks require a project, priority, status, and due date."
      onClose={onClose}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" disabled={!validation.valid}>
            {task ? "Save task" : "Create task"}
          </Button>
        </>
      }
    >
      <form id="task-form" className="space-y-4" onSubmit={submit} noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Title"
            value={values.title}
            onChange={(event) =>
              setValues((current) => ({ ...current, title: event.target.value }))
            }
            onBlur={() => setTouched((current) => ({ ...current, title: true }))}
            error={fieldError("title")}
            placeholder="Publish API quickstart"
          />
          <TextField
            label="Due date"
            type="date"
            value={values.dueDate}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                dueDate: event.target.value,
              }))
            }
            onBlur={() =>
              setTouched((current) => ({ ...current, dueDate: true }))
            }
            error={fieldError("dueDate")}
          />
        </div>
        <TextareaField
          label="Description"
          value={values.description}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
          onBlur={() =>
            setTouched((current) => ({ ...current, description: true }))
          }
          error={fieldError("description")}
          placeholder="Describe the work and acceptance context."
        />
        <div className="grid gap-4 md:grid-cols-3">
          <SelectField
            label="Project"
            value={values.projectId}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                projectId: event.target.value,
              }))
            }
            onBlur={() =>
              setTouched((current) => ({ ...current, projectId: true }))
            }
            error={fieldError("projectId")}
            options={projects.map((project) => ({
              value: project.id,
              label: project.title,
            }))}
          />
          <SelectField
            label="Priority"
            value={values.priority}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                priority: event.target.value as TaskPriority,
              }))
            }
            onBlur={() =>
              setTouched((current) => ({ ...current, priority: true }))
            }
            error={fieldError("priority")}
            options={taskPriorities}
          />
          <SelectField
            label="Status"
            value={values.status}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                status: event.target.value as TaskStatus,
              }))
            }
            onBlur={() => setTouched((current) => ({ ...current, status: true }))}
            error={fieldError("status")}
            options={taskStatuses}
          />
        </div>
      </form>
    </Modal>
  );
}
