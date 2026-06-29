"use client";

import { Edit3, Filter, FolderKanban, Plus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { projectStatuses, projectStatusTone } from "@/constants/options";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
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
import type { Project, ProjectFormValues, ProjectStatus } from "@/types";
import { formatDate } from "@/utils/date";
import { validateProjectForm } from "@/utils/validation";

type StatusFilter = "all" | ProjectStatus;

const emptyProjectForm: ProjectFormValues = {
  title: "",
  description: "",
  status: "planned",
};

export function ProjectsView() {
  const {
    hydrated,
    projects,
    tasks,
    createProject,
    updateProject,
    deleteProject,
  } = useDevFlow();
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesQuery =
        !normalizedQuery ||
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.description.toLowerCase().includes(normalizedQuery);
      const matchesStatus = status === "all" || project.status === status;

      return matchesQuery && matchesStatus;
    });
  }, [projects, query, status]);

  if (!hydrated) {
    return <PageSkeleton />;
  }

  const openCreate = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    deleteProject(deleteTarget.id);
    addToast({
      title: "Project deleted",
      description: `${deleteTarget.title} and its linked tasks were removed.`,
    });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Create, edit, search, filter, and remove developer initiatives."
        action={
          <Button icon={<Plus className="size-4" />} onClick={openCreate}>
            Create project
          </Button>
        }
      />

      <Card>
        <CardBody className="flex flex-col gap-3 md:flex-row md:items-center">
          <SearchInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="md:max-w-sm"
          />
          <div className="flex items-center gap-2 md:ml-auto">
            <Filter className="size-4 text-zinc-400" />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/10 dark:border-zinc-800 dark:bg-zinc-950"
              aria-label="Filter projects by status"
            >
              <option value="all">All statuses</option>
              {projectStatuses.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </CardBody>
      </Card>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create the first project to start grouping tasks."
          action={<Button onClick={openCreate}>Create project</Button>}
        />
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects match"
          description="Adjust the search term or status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery("");
                setStatus("all");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredProjects.map((project) => {
            const linkedTasks = tasks.filter(
              (task) => task.projectId === project.id,
            );
            const completedTasks = linkedTasks.filter(
              (task) => task.status === "done",
            ).length;

            return (
              <Card key={project.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-semibold text-zinc-950 dark:text-zinc-100">
                          {project.title}
                        </h2>
                        <Badge tone={projectStatusTone[project.status]}>
                          {
                            projectStatuses.find(
                              (option) => option.value === project.status,
                            )?.label
                          }
                        </Badge>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                        {project.description}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(project)}
                        aria-label={`Edit ${project.title}`}
                      >
                        <Edit3 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(project)}
                        aria-label={`Delete ${project.title}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">Created</p>
                      <p className="mt-1 font-medium text-zinc-950 dark:text-zinc-100">
                        {formatDate(project.createdAt)}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">Tasks</p>
                      <p className="mt-1 font-medium text-zinc-950 dark:text-zinc-100">
                        {linkedTasks.length}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500 dark:text-zinc-400">Done</p>
                      <p className="mt-1 font-medium text-zinc-950 dark:text-zinc-100">
                        {completedTasks}
                      </p>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <ProjectFormDialog
        open={formOpen}
        project={editingProject}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          if (editingProject) {
            updateProject(editingProject.id, values);
            addToast({
              title: "Project updated",
              description: `${values.title} was saved.`,
            });
          } else {
            createProject(values);
            addToast({
              title: "Project created",
              description: `${values.title} was added.`,
            });
          }
          setFormOpen(false);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={`Deleting ${deleteTarget?.title ?? "this project"} also removes linked tasks from localStorage.`}
        confirmLabel="Delete project"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function ProjectFormDialog({
  open,
  project,
  onClose,
  onSubmit,
}: {
  open: boolean;
  project: Project | null;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => void;
}) {
  const [values, setValues] = useState<ProjectFormValues>(emptyProjectForm);
  const [touched, setTouched] = useState<Record<keyof ProjectFormValues, boolean>>({
    title: false,
    description: false,
    status: false,
  });

  useEffect(() => {
    if (open) {
      setValues(
        project
          ? {
              title: project.title,
              description: project.description,
              status: project.status,
            }
          : emptyProjectForm,
      );
      setTouched({ title: false, description: false, status: false });
    }
  }, [open, project]);

  const validation = useMemo(() => validateProjectForm(values), [values]);
  const fieldError = (field: keyof ProjectFormValues) =>
    touched[field] ? validation.errors[field] : undefined;

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ title: true, description: true, status: true });

    if (validation.valid) {
      onSubmit(values);
    }
  };

  return (
    <Modal
      open={open}
      title={project ? "Edit project" : "Create project"}
      description="Project details are stored locally in this browser."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="project-form"
            disabled={!validation.valid}
          >
            {project ? "Save project" : "Create project"}
          </Button>
        </>
      }
    >
      <form id="project-form" className="space-y-4" onSubmit={submit} noValidate>
        <TextField
          label="Title"
          value={values.title}
          onChange={(event) =>
            setValues((current) => ({ ...current, title: event.target.value }))
          }
          onBlur={() => setTouched((current) => ({ ...current, title: true }))}
          error={fieldError("title")}
          placeholder="Developer Portal"
        />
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
          placeholder="What is this project responsible for?"
        />
        <SelectField
          label="Status"
          value={values.status}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              status: event.target.value as ProjectStatus,
            }))
          }
          onBlur={() => setTouched((current) => ({ ...current, status: true }))}
          error={fieldError("status")}
          options={projectStatuses}
        />
      </form>
    </Modal>
  );
}
