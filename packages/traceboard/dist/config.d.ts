export interface TraceboardConfig {
    token: string;
}
export declare function getConfigPath(): string;
export declare function readConfig(): TraceboardConfig | null;
export declare function writeConfig(config: TraceboardConfig): void;
