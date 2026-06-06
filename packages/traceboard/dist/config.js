import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
const CONFIG_DIR = join(homedir(), ".config", "traceboard");
const CONFIG_PATH = join(CONFIG_DIR, "config.json");
export function getConfigPath() {
    return CONFIG_PATH;
}
export function readConfig() {
    try {
        const raw = readFileSync(CONFIG_PATH, "utf-8");
        const parsed = JSON.parse(raw);
        if (!parsed.token || typeof parsed.token !== "string") {
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
export function writeConfig(config) {
    mkdirSync(dirname(CONFIG_PATH), { recursive: true });
    writeFileSync(CONFIG_PATH, `${JSON.stringify(config, null, 2)}\n`, "utf-8");
}
