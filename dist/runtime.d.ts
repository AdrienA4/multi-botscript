import { Client } from "discord.js";
import type { MultiBotConfig } from "./types.js";
export interface RunningBot {
    name: string;
    client: Client;
}
export interface RunBotsResult {
    started: RunningBot[];
    failed: Array<{
        name: string;
        error: unknown;
    }>;
}
export declare function runBots(config: MultiBotConfig, workspaceRoot?: string): Promise<RunBotsResult>;
export declare function shutdownBots(bots: RunningBot[]): Promise<void>;
export declare function runBotsFromConfigFile(configPath: string): Promise<RunBotsResult>;
export declare function resolveDefaultConfigPath(cwd?: string): Promise<string | undefined>;
//# sourceMappingURL=runtime.d.ts.map