"use client";

import { FolderKanban, MoreVertical, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createProject, deleteProject } from "@/app/actions/projects";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface ProjectRow {
  id: string;
  name: string;
}

interface ProjectSidebarProps {
  projects: ProjectRow[];
  isOpen: boolean;
  overlayMode?: boolean;
  onClose?: () => void;
  className?: string;
}

function ProjectSidebar({
  projects,
  isOpen,
  overlayMode = false,
  onClose,
  className,
}: ProjectSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreating, startCreateTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const activeProjectId = pathname.startsWith("/workspace/")
    ? pathname.split("/")[2]
    : undefined;

  const handleCreateProject = () => {
    const trimmedName = newProjectName.trim();

    if (!trimmedName) {
      return;
    }

    startCreateTransition(async () => {
      const project = await createProject(trimmedName);
      setNewProjectOpen(false);
      setNewProjectName("");
      router.push(`/workspace/${project.id}`);
      router.refresh();
    });
  };

  const handleDeleteProject = (projectId: string) => {
    startDeleteTransition(async () => {
      await deleteProject(projectId, { activeProjectId });
      router.refresh();
    });
  };

  return (
    <>
      <aside
        aria-hidden={!isOpen}
        className={cn(
          "flex h-screen w-[260px] shrink-0 flex-col border-r border-default bg-sidebar transition-transform duration-300 ease-in-out",
          overlayMode && "fixed inset-y-0 left-0 z-40 shadow-xl",
          overlayMode && !isOpen && "-translate-x-full",
          !overlayMode && !isOpen && "hidden",
          className
        )}
      >
        <ScrollArea className="flex-1">
          <div className="space-y-4 p-3">
            <div className="border-b border-default px-2 pb-4">
              <Image
                src="/logo.png"
                alt="Traceboard"
                width={1432}
                height={459}
                className="h-8 w-auto max-w-full"
                priority
              />
            </div>

            <nav aria-label="Projects">
              <h2 className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-secondary">
                Projects
              </h2>
              <ul className="mt-1 space-y-1">
                {projects.map((project) => {
                  const isActive = project.id === activeProjectId;

                  return (
                    <li key={project.id}>
                      <div
                        className={cn(
                          "group relative flex items-center rounded-lg",
                          isActive && "bg-active"
                        )}
                      >
                        <Link
                          href={`/workspace/${project.id}`}
                          className={cn(
                            "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-primary transition-colors hover:bg-active",
                            isActive && "bg-active"
                          )}
                        >
                          <FolderKanban className="h-4 w-4 shrink-0 text-secondary" />
                          <span className="truncate">{project.name}</span>
                        </Link>

                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label={`${project.name} options`}
                                className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100"
                              />
                            }
                          >
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-40">
                            <DropdownMenuItem>Edit Name</DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              disabled={isDeleting}
                              onClick={() => handleDeleteProject(project.id)}
                            >
                              Delete Project
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </ScrollArea>

        <div className="border-t border-default p-3">
          <Button
            type="button"
            className="w-full rounded-xl bg-brand text-primary hover:bg-brand/90"
            onClick={() => setNewProjectOpen(true)}
          >
            <Plus className="h-4 w-4" />
            + New Project
          </Button>
        </div>
      </aside>

      {overlayMode && isOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/40 transition-opacity duration-300"
          onClick={onClose}
        />
      ) : null}

      <EditorDialog
        open={newProjectOpen}
        onOpenChange={setNewProjectOpen}
        title="Create project"
        description="Name your project workspace."
        confirmLabel={isCreating ? "Creating..." : "Create project"}
        confirmDisabled={newProjectName.trim().length === 0 || isCreating}
        onCancel={() => setNewProjectName("")}
        onConfirm={handleCreateProject}
      >
        <Input
          value={newProjectName}
          onChange={(event) => setNewProjectName(event.target.value)}
          placeholder="Project name"
          aria-label="Project name"
          className="rounded-lg"
          disabled={isCreating}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleCreateProject();
            }
          }}
        />
      </EditorDialog>
    </>
  );
}

export { ProjectSidebar };
export type { ProjectRow, ProjectSidebarProps };
