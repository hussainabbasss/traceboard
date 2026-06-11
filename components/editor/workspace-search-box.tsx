"use client";

import { FolderKanban } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useWorkspaceUi } from "@/components/editor/workspace-ui-context";
import { cn } from "@/lib/utils";

interface ProjectRow {
  id: string;
  name: string;
}

interface WorkspaceSearchBoxProps {
  projects: ProjectRow[];
  className?: string;
}

function WorkspaceSearchBox({ projects, className }: WorkspaceSearchBoxProps) {
  const { searchQuery, setSearchQuery } = useWorkspaceUi();
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return projects;
    }

    return projects.filter((project) =>
      project.name.toLowerCase().includes(query)
    );
  }, [projects, searchQuery]);

  const showResults = isFocused && (searchQuery.length > 0 || projects.length > 0);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <Input
        type="search"
        placeholder="Search workspace..."
        aria-label="Search workspace"
        aria-expanded={showResults}
        aria-controls="workspace-search-results"
        aria-autocomplete="list"
        role="combobox"
        className="rounded-lg"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        onFocus={() => setIsFocused(true)}
      />

      {showResults ? (
        <div
          id="workspace-search-results"
          role="listbox"
          className="absolute top-[calc(100%+0.375rem)] right-0 left-0 z-50 overflow-hidden rounded-lg border border-default bg-popover shadow-lg ring-1 ring-foreground/10"
        >
          <ScrollArea className="max-h-56">
            {filteredProjects.length > 0 ? (
              <ul className="p-1">
                {filteredProjects.map((project) => (
                  <li key={project.id}>
                    <Link
                      href={`/workspace/${project.id}`}
                      role="option"
                      className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-popover-foreground transition-colors hover:bg-active"
                      onClick={() => {
                        setSearchQuery("");
                        setIsFocused(false);
                      }}
                    >
                      <FolderKanban
                        className="h-4 w-4 shrink-0 text-secondary"
                        aria-hidden
                      />
                      <span className="truncate">{project.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-4 text-center text-xs text-secondary">
                No projects match your search.
              </p>
            )}
          </ScrollArea>
        </div>
      ) : null}
    </div>
  );
}

export { WorkspaceSearchBox };
export type { ProjectRow, WorkspaceSearchBoxProps };
