import { DashboardView } from "@/components/features/dashboard/dashboard-view";
import { WorkspacePage } from "@/components/layout/workspace-page";

export default function DashboardPage() {
  return (
    <WorkspacePage>
      <DashboardView />
    </WorkspacePage>
  );
}
