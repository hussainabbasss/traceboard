#!/usr/bin/env node
import { isCancel } from "@clack/prompts";
import { runInit } from "./init.js";
import { runLogin } from "./login.js";
const [, , command, ...args] = process.argv;
async function main() {
    const normalizedCommand = command === "--init" ? "init" : command;
    switch (normalizedCommand) {
        case "login":
            await runLogin();
            return;
        case "init":
            await runInit();
            return;
        default:
            if (isCancel(command)) {
                process.exit(0);
            }
            console.error(`Unknown command: ${command ?? "(none)"}`);
            console.error("");
            console.error("Usage:");
            console.error("  traceboard login   Authenticate with your Traceboard account");
            console.error("  traceboard init    Sync workspace context into ./context");
            process.exit(1);
    }
}
main().catch((error) => {
    const message = error instanceof Error ? error.message : "Unexpected CLI error.";
    console.error(message);
    process.exit(1);
});
