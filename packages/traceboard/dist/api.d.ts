export interface WorkspaceSummary {
    id: string;
    name: string;
}
export interface DynamicContextFiles {
    projectOverview: string;
    roadmap: string;
    uiContext: string;
}
export declare function fetchWorkspaces(token: string): Promise<WorkspaceSummary[]>;
export declare function fetchWorkspaceContext(token: string, workspaceId: string): Promise<DynamicContextFiles>;
