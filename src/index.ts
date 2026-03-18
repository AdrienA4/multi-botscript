export type {
  BotProjectConfig,
  CreateBotClientContext,
  MultiBotConfig,
} from "./types.js";
export { runBots, runBotsFromConfigFile, shutdownBots } from "./runtime.js";

import type { MultiBotConfig } from "./types.js";

export function defineMultiBotConfig(config: MultiBotConfig): MultiBotConfig {
  return config;
}
