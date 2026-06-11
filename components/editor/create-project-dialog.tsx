"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createProject } from "@/app/actions/projects";
import { EditorDialog } from "@/components/editor/editor-dialog";
import { Input } from "@/components/ui/input";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function CreateProjectDialog({ open, onOpenChange }: CreateProjectDialogProps) {
  const router = useRouter();
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreating, startCreateTransition] = useTransition();

  const handleCreateProject = () => {
    const trimmedName = newProjectName.trim();

    if (!trimmedName) {
      return;
    }

    startCreateTransition(async () => {
      const project = await createProject(trimmedName);
      onOpenChange(false);
      setNewProjectName("");
      router.push(`/workspace/${project.id}`);
      router.refresh();
    });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setNewProjectName("");
    }

    onOpenChange(nextOpen);
  };

  return (
    <EditorDialog
      open={open}
      onOpenChange={handleOpenChange}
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
  );
}

export { CreateProjectDialog };
