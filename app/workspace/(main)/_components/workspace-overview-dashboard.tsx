import { FolderKanban, Users } from "lucide-react";
import Link from "next/link";

import type {
  OverviewPersonalProject,
  OverviewSharedProject,
} from "@/lib/projects";

interface WorkspaceOverviewDashboardProps {
  personalProjects: OverviewPersonalProject[];
  sharedProjects: OverviewSharedProject[];
}

function formatLastEdited(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function WorkspaceOverviewDashboard({
  personalProjects,
  sharedProjects,
}: WorkspaceOverviewDashboardProps) {
  return (
    <div className="h-full overflow-y-auto bg-base">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:px-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Select a project from the sidebar or click a workspace below to open
            the canvas layout.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xs font-semibold tracking-wider text-muted-foreground">
            RECENT CANVAS WORKSPACES
          </h2>
          {personalProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {personalProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/workspace/${project.id}`}
                  className="group flex flex-col gap-3 rounded-xl border border-black bg-[#12141c] p-4 transition-colors hover:border-[#6366f1]/50 hover:bg-[#161923]"
                >
                  <div className="flex items-center gap-2.5">
                    <FolderKanban
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span className="truncate font-medium text-primary">
                      {project.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Last edited {formatLastEdited(project.updatedAt)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-black bg-transparent px-6 py-10 text-center text-sm text-muted-foreground">
              No personal workspaces yet. Create one from the sidebar.
            </div>
          )}
        </section>

        <div
          className="border-t border-black/40"
          role="separator"
          aria-hidden
        />

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users
              className="h-4 w-4 text-muted-foreground"
              aria-hidden
            />
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground">
              SHARED WITH ME
            </h2>
          </div>

          {sharedProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sharedProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/workspace/${project.id}`}
                  className="group flex flex-col gap-2.5 rounded-xl border border-black bg-[#12141c] p-4 transition-colors hover:border-emerald-500/40 hover:bg-[#161923]"
                >
                  <div className="flex items-center gap-2.5">
                    <Users
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span className="truncate font-medium text-primary">
                      {project.name}
                    </span>
                  </div>
                  <span className="inline-flex w-fit rounded-md bg-[#1c1f2e] px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {project.ownerLabel}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    Last edited {formatLastEdited(project.updatedAt)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-black bg-transparent px-6 py-12 text-center text-sm text-muted-foreground">
              No workspaces have been shared with you yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export { WorkspaceOverviewDashboard };
