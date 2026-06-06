import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as p from "@clack/prompts";
import { fetchWorkspaceContext, fetchWorkspaces } from "./api.js";
import { readConfig } from "./config.js";
import { STATIC_CONTEXT_FILES } from "./static-templates.js";
const DYNAMIC_FILE_MAP = {
    "project-overview.md": "projectOverview",
    "roadmap.md": "roadmap",
    "ui-context.md": "uiContext",
};
function writeContextFiles(targetDir, dynamicFiles) {
    mkdirSync(targetDir, { recursive: true });
    for (const [filename, key] of Object.entries(DYNAMIC_FILE_MAP)) {
        writeFileSync(join(targetDir, filename), `${dynamicFiles[key]}\n`, "utf-8");
    }
    for (const [filename, content] of Object.entries(STATIC_CONTEXT_FILES)) {
        writeFileSync(join(targetDir, filename), `${content}\n`, "utf-8");
    }
}
export async function runInit() {
    p.intro("Traceboard CLI");
    const config = readConfig();
    if (!config?.token) {
        p.note('Please run "traceboard login" first.');
        process.exit(1);
    }
    const spinner = p.spinner();
    try {
        spinner.start("Fetching active workspaces...");
        const workspaces = await fetchWorkspaces(config.token);
        spinner.stop("Workspaces loaded.");
        if (workspaces.length === 0) {
            p.cancel("No active workspaces found for this account.");
            process.exit(1);
        }
        const selectedId = await p.select({
            message: "Select the Traceboard workspace to link to this project:",
            options: workspaces.map((workspace) => ({
                value: workspace.id,
                label: workspace.name,
            })),
        });
        if (p.isCancel(selectedId)) {
            p.cancel("Initialization cancelled.");
            process.exit(0);
        }
        spinner.start("Connecting to cloud schema and compiling context layers...");
        const dynamicFiles = await fetchWorkspaceContext(config.token, selectedId);
        const contextDir = join(process.cwd(), "context");
        writeContextFiles(contextDir, dynamicFiles);
        spinner.stop("Context files written.");
        p.outro("Context directory synchronized. Ready for AI prompt optimization!");
    }
    catch (error) {
        spinner.stop("Synchronization failed.");
        const message = error instanceof Error ? error.message : "Context synchronization failed.";
        p.cancel(message);
        process.exit(1);
    }
}
