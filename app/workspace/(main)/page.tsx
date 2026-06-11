import { WorkspaceOverviewDashboard } from "@/app/workspace/(main)/_components/workspace-overview-dashboard";
import {
  getOverviewPersonalProjectsForCurrentUser,
  getOverviewSharedProjectsForCurrentUser,
  getPersonalProjectCountForCurrentUser,
} from "@/lib/projects";

export default async function WorkspacePage() {
  const [personalProjects, sharedProjects, ownedProjectCount] = await Promise.all([
    getOverviewPersonalProjectsForCurrentUser(),
    getOverviewSharedProjectsForCurrentUser(),
    getPersonalProjectCountForCurrentUser(),
  ]);

  return (
    <WorkspaceOverviewDashboard
      personalProjects={personalProjects}
      sharedProjects={sharedProjects}
      ownedProjectCount={ownedProjectCount}
    />
  );
}
