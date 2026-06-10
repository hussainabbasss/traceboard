"use client";

import { Settings } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import {
  getProjectMembers,
  inviteUserToProject,
  type ProjectMemberSummary,
} from "@/app/actions/collaboration";
import { CliAuthPanel } from "@/app/workspace/[projectId]/_components/cli-auth-panel";
import { ContextConfigurationPanel } from "@/app/workspace/[projectId]/_components/context-configuration-panel";
import { EditorDialogContent } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspacePreferences } from "@/lib/workspace-preferences";

interface WorkspaceSettingsDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function roleLabel(role: ProjectMemberSummary["role"]) {
  if (role === "OWNER") {
    return "Owner";
  }

  if (role === "ADMIN") {
    return "Admin";
  }

  return "Editor";
}

function WorkspaceSettingsDialog({
  projectId,
  open,
  onOpenChange,
}: WorkspaceSettingsDialogProps) {
  const [email, setEmail] = useState("");
  const [members, setMembers] = useState<ProjectMemberSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("collaborators");
  const [isPending, startTransition] = useTransition();
  const {
    showRemoteCursors,
    compactTabBar,
    developerMode,
    setShowRemoteCursors,
    setCompactTabBar,
    setDeveloperMode,
  } = useWorkspacePreferences();

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    void getProjectMembers(projectId)
      .then((nextMembers) => {
        if (!cancelled) {
          setMembers(nextMembers);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMembers([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, projectId]);

  function handleInvite() {
    setError(null);

    startTransition(async () => {
      try {
        await inviteUserToProject(projectId, email);
        setEmail("");
        const nextMembers = await getProjectMembers(projectId);
        setMembers(nextMembers);
      } catch (inviteError) {
        setError(
          inviteError instanceof Error
            ? inviteError.message
            : "Unable to invite collaborator"
        );
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-primary">Project Settings</DialogTitle>
          <DialogDescription className="text-secondary">
            Manage collaborators, context configuration, CLI authentication, and
            workspace preferences.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="collaborators">Collaborators</TabsTrigger>
            <TabsTrigger value="context">Context Configuration</TabsTrigger>
            <TabsTrigger value="developer">Developer CLI</TabsTrigger>
            <TabsTrigger value="workspace">Workspace Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="collaborators" className="space-y-4 pt-2">
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="collaborator@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-label="Collaborator email address"
                className="rounded-lg"
              />
              <Button
                type="button"
                className="shrink-0 bg-brand text-primary hover:bg-brand/90"
                disabled={isPending || !email.trim()}
                onClick={handleInvite}
              >
                Invite
              </Button>
            </div>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-secondary">
                Active members
              </p>
              <ul className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-default bg-surface p-2">
                {members.map((member) => (
                  <li
                    key={member.userId}
                    className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5"
                  >
                    <span className="truncate text-sm text-primary">
                      {member.email}
                    </span>
                    <span className="shrink-0 text-xs text-secondary">
                      {roleLabel(member.role)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="context">
            <ContextConfigurationPanel
              projectId={projectId}
              active={open && activeTab === "context"}
            />
          </TabsContent>

          <TabsContent value="developer">
            <CliAuthPanel />
          </TabsContent>

          <TabsContent value="workspace" className="space-y-4 pt-2">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-default bg-surface px-3 py-3">
              <div className="space-y-1">
                <Label htmlFor="show-remote-cursors">Show Remote Cursors</Label>
                <p className="text-xs text-secondary">
                  Display other users&apos; mouse movements on the canvas.
                </p>
              </div>
              <Switch
                id="show-remote-cursors"
                checked={showRemoteCursors}
                onCheckedChange={setShowRemoteCursors}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-default bg-surface px-3 py-3">
              <div className="space-y-1">
                <Label htmlFor="compact-tab-bar">Compact Tab Bar</Label>
                <p className="text-xs text-secondary">
                  Decrease horizontal padding on editor tabs.
                </p>
              </div>
              <Switch
                id="compact-tab-bar"
                checked={compactTabBar}
                onCheckedChange={setCompactTabBar}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-default bg-surface px-3 py-3">
              <div className="space-y-1">
                <Label htmlFor="developer-mode">Developer Mode Utilities</Label>
                <p className="text-xs text-secondary">
                  Log low-level performance telemetry in the console.
                </p>
              </div>
              <Switch
                id="developer-mode"
                checked={developerMode}
                onCheckedChange={setDeveloperMode}
              />
            </div>
          </TabsContent>
        </Tabs>
      </EditorDialogContent>
    </Dialog>
  );
}

interface WorkspaceSettingsTriggerProps {
  projectId: string;
}

function WorkspaceSettingsTrigger({ projectId }: WorkspaceSettingsTriggerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Open project settings"
        className="mx-1 my-1 shrink-0 rounded-md"
        onClick={() => setOpen(true)}
      >
        <Settings className="h-4 w-4" />
      </Button>

      <WorkspaceSettingsDialog
        projectId={projectId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}

export { WorkspaceSettingsDialog, WorkspaceSettingsTrigger };
