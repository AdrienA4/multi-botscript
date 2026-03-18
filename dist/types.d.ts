import type { ClientOptions } from "discord.js";
export interface BotProjectConfig {
    name: string;
    path: string;
    entry?: string;
    tokenEnv?: string;
    options?: ClientOptions;
}
export interface MultiBotConfig {
    bots: BotProjectConfig[];
    envFile?: string;
    botsBasePath?: string;
    onError?: "continue" | "stop";
}
export interface CreateBotClientContext {
    name: string;
    token: string;
    tokenEnv: string;
    rootPath: string;
}
export interface BotClientModule {
    createBotClient?: (ctx: CreateBotClientContext) => Promise<import("discord.js").Client> | import("discord.js").Client;
    default?: (ctx: CreateBotClientContext) => Promise<import("discord.js").Client> | import("discord.js").Client;
}
//# sourceMappingURL=types.d.ts.map