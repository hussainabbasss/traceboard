export const DEFAULT_API_BASE_URL = "https://traceboard.app";
export function resolveApiBaseUrl() {
    const override = process.env.TRACEBOARD_API_URL?.trim();
    if (override) {
        return override.replace(/\/$/, "");
    }
    return DEFAULT_API_BASE_URL;
}
