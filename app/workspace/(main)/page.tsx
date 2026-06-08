import { WorkspaceOverviewDashboard } from "@/app/workspace/(main)/_components/workspace-overview-dashboard";
import {
  getOverviewPersonalProjectsForCurrentUser,
  getOverviewSharedProjectsForCurrentUser,
} from "@/lib/projects";

export default async function WorkspacePage() {
  const [personalProjects, sharedProjects] = await Promise.all([
    getOverviewPersonalProjectsForCurrentUser(),
    getOverviewSharedProjectsForCurrentUser(),
  ]);

  return (
    <WorkspaceOverviewDashboard
      personalProjects={personalProjects}
      sharedProjects={sharedProjects}
    />
  );
}
