import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

export interface TraceboardConfig {
  token: string;
}

const CONFIG_DIR = join(homedir(), ".config", "traceboard");
const CONFIG_PATH = join(CONFIG_DIR, "config.json");

export function getConfigPath(): string {
  return CONFIG_PATH;
}

export function readConfig(): TraceboardConfig | null {
  try {
    const raw = readFileSync(CONFIG_PATH, "utf-8");
    const parsed = JSON.parse(raw) as TraceboardConfig;

    if (!parsed.token || typeof parsed.token !== "string") {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function writeConfig(config: TraceboardConfig): void {
  mkdirSync(dirname(CONFIG_PATH), { recursive: true });
  writeFileSync(CONFIG_PATH, `${JSON.stringify(config, null, 2)}\n`, "utf-8");
}
