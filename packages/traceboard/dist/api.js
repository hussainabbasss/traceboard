import { resolveApiBaseUrl } from "./constants.js";
async function parseErrorMessage(response) {
    try {
        const body = (await response.json());
        return body.error ?? `Request failed with status ${response.status}.`;
    }
    catch {
        return `Request failed with status ${response.status}.`;
    }
}
export async function fetchWorkspaces(token) {
    const response = await fetch(`${resolveApiBaseUrl()}/api/cli/workspaces`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
    }
    return (await response.json());
}
export async function fetchWorkspaceContext(token, workspaceId) {
    const response = await fetch(`${resolveApiBaseUrl()}/api/cli/workspaces/${workspaceId}/sync`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error(await parseErrorMessage(response));
    }
    const body = (await response.json());
    return body.files;
}
