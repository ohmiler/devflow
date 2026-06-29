import { TasksView } from "@/components/features/tasks/tasks-view";
import { WorkspacePage } from "@/components/layout/workspace-page";

export default function TasksPage() {
  return (
    <WorkspacePage>
      <TasksView />
    </WorkspacePage>
  );
}
