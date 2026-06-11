"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  BookOpen,
  FileText,
  FolderKanban,
  KeyRound,
  Layers,
  Network,
  Sparkles,
  Terminal,
  Users,
  Zap,
} from "lucide-react";

import {
  CliIllustration,
  ContextFilesIllustration,
  SettingsIllustration,
  WorkspaceIllustration,
} from "@/components/docs/docs-illustrations";
import { TerminalCommand } from "@/components/landing/terminal-command";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CONTEXT_FILES = [
  {
    number: "01",
    path: "context/project-overview.md",
    description:
      "Product definition, milestone targets, feature scope, and workspace execution boundaries.",
  },
  {
    number: "02",
    path: "context/architecture-context.md",
    description:
      "System structure, service boundaries, data models, state flows, and architectural invariants.",
  },
  {
    number: "03",
    path: "context/ui-context.md",
    description:
      "Theme tokens, typography, layout conventions, canvas rules, and component patterns.",
  },
  {
    number: "04",
    path: "context/code-standards.md",
    description:
      "Syntax rules, framework conventions, error-handling patterns, and file organization.",
  },
  {
    number: "05",
    path: "context/ai-workflow-rules.md",
    description:
      "Agent workflow rules, scoping discipline, delivery approach, and doc-sync requirements.",
  },
  {
    number: "06",
    path: "context/progress-tracker.md",
    description:
      "Active ledger of completed work, in-progress items, next steps, and open questions.",
  },
] as const;

function DocSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-primary">{title}</h2>
      <div className="space-y-4 text-sm leading-relaxed text-secondary">
        {children}
      </div>
    </section>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-5">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}

function InfoCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-default bg-surface p-4">
      <h3 className="text-sm font-medium text-primary">{title}</h3>
      <div className="mt-2 text-sm text-secondary">{children}</div>
    </div>
  );
}

export function DocumentationContent() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wider text-brand">
          Traceboard Docs
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
          Documentation
        </h1>
        <p className="max-w-2xl text-base text-secondary">
          Everything you need to scope products visually, align your team, and
          ship AI-ready context into your editor — without hand-writing markdown
          from scratch.
        </p>
      </header>

      <Tabs defaultValue="overview" className="gap-6">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-surface p-1">
          <TabsTrigger value="overview" className="gap-1.5 rounded-md text-xs">
            <BookOpen className="size-3.5" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="projects" className="gap-1.5 rounded-md text-xs">
            <FolderKanban className="size-3.5" />
            Projects
          </TabsTrigger>
          <TabsTrigger value="collaboration" className="gap-1.5 rounded-md text-xs">
            <Users className="size-3.5" />
            Collaboration
          </TabsTrigger>
          <TabsTrigger value="context" className="gap-1.5 rounded-md text-xs">
            <Layers className="size-3.5" />
            Context Engine
          </TabsTrigger>
          <TabsTrigger value="cli-auth" className="gap-1.5 rounded-md text-xs">
            <KeyRound className="size-3.5" />
            CLI Auth
          </TabsTrigger>
          <TabsTrigger value="cli-sync" className="gap-1.5 rounded-md text-xs">
            <Terminal className="size-3.5" />
            Local Sync
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-10">
          <DocSection title="What is Traceboard?">
            <p>
              <strong className="text-primary">Traceboard</strong> is a
              collaborative workspace for product and engineering teams who
              build with AI coding tools. Map your product on a visual canvas,
              write specs in documents, and let Traceboard compile everything
              into structured context files your AI editor actually understands.
            </p>
            <p>
              Instead of copying PRDs into chat windows or maintaining a messy
              folder of half-finished markdown, you work in one place — then
              export a clean, consistent context bundle straight into your local
              codebase.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <WorkspaceIllustration />
              <ContextFilesIllustration />
            </div>
          </DocSection>

          <DocSection title="Why we built it">
            <p>
              Modern AI editors are only as good as the context you give them.
              Most teams still bridge that gap manually: pasting requirements,
              rewriting architecture notes, and hoping the model remembers your
              conventions across sessions.
            </p>
            <p>That breaks down fast when:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Product thinking lives in FigJam, Notion, or scattered docs —
                not where you code.
              </li>
              <li>
                Every developer maintains their own version of{" "}
                <code className="rounded bg-base px-1 py-0.5 font-mono text-xs text-primary">
                  code-standards.md
                </code>{" "}
                and{" "}
                <code className="rounded bg-base px-1 py-0.5 font-mono text-xs text-primary">
                  project-overview.md
                </code>
                .
              </li>
              <li>
                Teammates drift out of sync because nobody has a single source
                of truth for scope, UI rules, or workflow constraints.
              </li>
              <li>
                Context windows fill up with redundant copy-paste instead of
                focused, reusable project knowledge.
              </li>
            </ul>
            <p>
              Traceboard exists to close that gap — turn messy early-stage
              product work into a repeatable context system your whole team (and
              your AI agents) can rely on.
            </p>
          </DocSection>

          <DocSection title="What you get">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <Network className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  Visual product mapping
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Sketch screens, flows, and system connections on a multiplayer
                  canvas so architecture is visible — not buried in prose.
                </p>
              </div>

              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <FileText className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  Living documentation
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Write PRDs, technical notes, and feature specs in workspace
                  documents alongside your canvas — all in one project.
                </p>
              </div>

              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <Sparkles className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  One-click context compilation
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Hit Convert to Context and Traceboard generates six markdown
                  files tailored to your project — overview, roadmap, UI rules,
                  standards, workflow, and progress tracking.
                </p>
              </div>

              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <Users className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  Built for teams
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Invite collaborators, edit together in real time, and keep
                  everyone aligned on the same scope before a single line of
                  code ships.
                </p>
              </div>

              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <Terminal className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  Local editor sync
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Pull your latest context into any repo with the Traceboard
                  CLI — ready for Cursor, Copilot, or whatever agent you use.
                </p>
              </div>

              <div className="rounded-lg border border-default bg-surface p-4">
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-brand/15">
                  <Zap className="size-4 text-brand" />
                </div>
                <h3 className="text-sm font-medium text-primary">
                  Less setup, more building
                </h3>
                <p className="mt-2 text-sm text-secondary">
                  Stop writing boilerplate context by hand. Spend your time on
                  features, not re-explaining your architecture every session.
                </p>
              </div>
            </div>
          </DocSection>

          <DocSection title="How it works">
            <p>
              Traceboard follows a simple loop — scope visually, compile
              context, code with confidence:
            </p>
            <StepList
              steps={[
                "Create a project and invite your team.",
                "Map the product on canvas and capture requirements in documents.",
                "Set project rules in Context Configuration so output matches your standards.",
                "Convert to Context to generate your six markdown files.",
                "Sync to your local repo with the CLI and start prompting your AI editor.",
              ]}
            />
            <InfoCard title="Bring your own editor">
              <p>
                Traceboard does not replace your IDE. It feeds it — giving
                Cursor, VS Code, or any AI-assisted workflow the structured
                project memory it needs to generate accurate, on-scope code.
              </p>
            </InfoCard>
          </DocSection>

          <DocSection title="Quick start">
            <StepList
              steps={[
                "Sign up free and open your workspace dashboard.",
                "Create your first project with + New Project.",
                "Add a canvas and a document — even rough notes are enough to start.",
                "Open Project Settings → Context Configuration and click Convert to Context.",
                "Copy files from the preview or sync them locally with traceboard-cli.",
              ]}
            />
            <div className="pt-2">
              <TerminalCommand command="npm i -g traceboard-cli" />
            </div>
          </DocSection>
        </TabsContent>

        <TabsContent value="projects" className="space-y-8">
          <DocSection title="Project lifecycle">
            <p>
              Projects are the top-level container for canvases, documents,
              collaborator access, context configuration, and generated
              snapshots. Each project receives a unique{" "}
              <code className="rounded bg-base px-1 py-0.5 font-mono text-xs text-primary">
                cuid()
              </code>{" "}
              identifier at creation time.
            </p>

            <StepList
              steps={[
                "Navigate to /workspace.",
                "Use the left sidebar and click + New Project at the bottom.",
                "Enter a descriptive project name and confirm.",
                "Open the project to start adding documents, canvases, and collaborators.",
              ]}
            />

            <InfoCard title="Workspace views">
              <p>
                The workspace dashboard shows two sections: projects you own and
                projects shared with you. Owned cards use a purple hover accent;
                shared cards use an emerald accent with an owner badge.
              </p>
            </InfoCard>
          </DocSection>
        </TabsContent>

        <TabsContent value="collaboration" className="space-y-8">
          <DocSection title="Team collaboration and access">
            <p>
              Share projects with teammates so everyone can edit canvases,
              documents, and context configuration together in real time.
            </p>

            <StepList
              steps={[
                "Open a project from the sidebar.",
                "Click the settings gear in the workspace tab bar.",
                "Select the Collaborators tab.",
                "Enter the teammate's registered email address.",
                "Choose a role and click Invite.",
              ]}
            />

            <div className="overflow-x-auto rounded-lg border border-default">
              <table className="w-full min-w-[420px] text-left text-sm">
                <thead className="border-b border-default bg-surface">
                  <tr>
                    <th className="px-4 py-3 font-medium text-primary">Role</th>
                    <th className="px-4 py-3 font-medium text-primary">
                      Capabilities
                    </th>
                  </tr>
                </thead>
                <tbody className="text-secondary">
                  <tr className="border-b border-default">
                    <td className="px-4 py-3 font-mono text-xs text-brand">
                      OWNER
                    </td>
                    <td className="px-4 py-3">
                      Full control — project deletion, invites, and all editing.
                    </td>
                  </tr>
                  <tr className="border-b border-default">
                    <td className="px-4 py-3 font-mono text-xs text-brand">
                      ADMIN
                    </td>
                    <td className="px-4 py-3">
                      Structural administration, invites, and full workspace
                      editing.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-mono text-xs text-brand">
                      EDITOR
                    </td>
                    <td className="px-4 py-3">
                      Canvas editing, document editing, and context generation.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p>
              Invited members see shared projects under{" "}
              <strong className="text-primary">Shared with me</strong> on their
              workspace dashboard. Membership is stored in the{" "}
              <code className="rounded bg-base px-1 py-0.5 font-mono text-xs text-primary">
                ProjectMember
              </code>{" "}
              table.
            </p>
          </DocSection>
        </TabsContent>

        <TabsContent value="context" className="space-y-8">
          <DocSection title="Context configuration and generation">
            <p>
              Traceboard's context engine bundles your directives, canvas nodes,
              and workspace documents into six markdown files optimized for AI
              coding agents such as Cursor or Copilot.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <ContextFilesIllustration />
              <InfoCard title="How generation works">
                <ul className="list-disc space-y-1 pl-4">
                  <li>
                    Three files are AI-synthesized: project overview, roadmap,
                    and UI context.
                  </li>
                  <li>
                    Three files are assembled from your saved directives and
                    neutral templates.
                  </li>
                  <li>
                    Each successful run upserts one row in{" "}
                    <code className="font-mono text-xs text-primary">
                      ContextGenerationSnapshot
                    </code>
                    .
                  </li>
                  <li>
                    Re-running generation replaces the previous snapshot for
                    that project.
                  </li>
                </ul>
              </InfoCard>
            </div>

            <h3 className="text-sm font-medium text-primary">
              The six context files
            </h3>
            <div className="overflow-x-auto rounded-lg border border-default">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="border-b border-default bg-surface">
                  <tr>
                    <th className="px-4 py-3 font-medium text-primary">#</th>
                    <th className="px-4 py-3 font-medium text-primary">File</th>
                    <th className="px-4 py-3 font-medium text-primary">
                      Purpose
                    </th>
                  </tr>
                </thead>
                <tbody className="text-secondary">
                  {CONTEXT_FILES.map((file) => (
                    <tr key={file.path} className="border-b border-default">
                      <td className="px-4 py-3 font-mono text-xs text-brand">
                        {file.number}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-primary">
                        {file.path}
                      </td>
                      <td className="px-4 py-3">{file.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className="text-sm font-medium text-primary">
              Configure and generate
            </h3>
            <StepList
              steps={[
                "Open Project Settings and select Context Configuration.",
                "Double-click a row to edit a directive for any of the five configurable files.",
                "Click Save Context to persist directives to TransformationRule.",
                "Click Convert to Context to compile canvas + documents + directives into a snapshot.",
                "Preview the six generated files in the compilation dialog and copy any file you need.",
              ]}
            />
          </DocSection>
        </TabsContent>

        <TabsContent value="cli-auth" className="space-y-8">
          <DocSection title="CLI authentication">
            <p>
              The Traceboard CLI connects your local repository to your cloud
              workspace. Authentication uses your Clerk user ID as a bearer
              token — no separate API key rotation is required.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <SettingsIllustration />
              <div className="space-y-4">
                <StepList
                  steps={[
                    "Open Project Settings from the workspace tab bar.",
                    "Select the Developer CLI tab.",
                    "Use the eye icon to reveal your token when needed.",
                    "Click the copy button — a toast confirms the token is on your clipboard.",
                    "Paste the token into the CLI when prompted during traceboard init.",
                  ]}
                />
                <InfoCard title="Security notes">
                  <ul className="list-disc space-y-1 pl-4">
                    <li>The token is masked by default in the UI.</li>
                    <li>
                      Copy always places the raw, unmasked Clerk ID on the
                      clipboard.
                    </li>
                    <li>
                      Treat the token like a password — do not commit it to
                      version control.
                    </li>
                  </ul>
                </InfoCard>
              </div>
            </div>
          </DocSection>
        </TabsContent>

        <TabsContent value="cli-sync" className="space-y-8">
          <DocSection title="CLI commands">
            <p>
              Install the Traceboard CLI globally, authenticate with your
              workspace token, and list every personal and shared project from
              the terminal.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <CliIllustration />
              <div className="space-y-4">
                <TerminalCommand command="npm i -g traceboard-cli" />
                <TerminalCommand command="traceboard init" />
                <TerminalCommand command="traceboard projects" />
                <InfoCard title="Command reference">
                  <ul className="list-disc space-y-1 pl-4">
                    <li>
                      <code className="font-mono text-xs text-primary">
                        traceboard init
                      </code>{" "}
                      — verify your auth token and save CLI credentials.
                    </li>
                    <li>
                      <code className="font-mono text-xs text-primary">
                        traceboard projects
                      </code>{" "}
                      — list all personal and shared workspace projects.
                    </li>
                  </ul>
                </InfoCard>
              </div>
            </div>
          </DocSection>

          <DocSection title="Local workspace sync">
            <p>
              After authenticating, pull your latest context snapshot into any
              local project directory. The CLI writes six markdown files under a{" "}
              <code className="rounded bg-base px-1 py-0.5 font-mono text-xs text-primary">
                context/
              </code>{" "}
              folder at your current working path.
            </p>

            <div className="grid gap-6 lg:grid-cols-2">
              <CliIllustration />
              <div className="space-y-4">
                <InfoCard title="What happens during init">
                  <ul className="list-disc space-y-1 pl-4">
                    <li>CLI prompts for your authentication token.</li>
                    <li>
                      A config file is saved to{" "}
                      <code className="font-mono text-xs text-primary">
                        ~/.config/traceboard-cli/config.json
                      </code>
                      .
                    </li>
                    <li>
                      You select a workspace from an interactive terminal menu.
                    </li>
                    <li>
                      The latest snapshot is downloaded from{" "}
                      <code className="font-mono text-xs text-primary">
                        ContextGenerationSnapshot
                      </code>
                      .
                    </li>
                  </ul>
                </InfoCard>
              </div>
            </div>

            <h3 className="text-sm font-medium text-primary">
              Pulling context into your repo
            </h3>
            <StepList
              steps={[
                "Run traceboard init from your local project root.",
                "Authenticate with your copied CLI token.",
                "Select the target workspace from the arrow-key menu.",
                "Confirm overwrite if a context/ folder already exists.",
                "Use the generated markdown files with your AI coding agent.",
              ]}
            />

            <InfoCard title="Prerequisite">
              <p>
                Generate a context snapshot in the web app first. The CLI reads
                the persisted database row — it does not re-run Gemini
                compilation locally.
              </p>
            </InfoCard>
          </DocSection>
        </TabsContent>
      </Tabs>

      <footer className="border-t border-default pt-8">
        <Link
          href="/"
          className="text-sm text-brand hover:underline"
        >
          ← Back to landing
        </Link>
      </footer>
    </div>
  );
}
