import { defineMultiBotConfig } from "../dist/index.js";

export default defineMultiBotConfig({
  envFile: "./config/custom.env",
  botsBasePath: "bots",
  onError: "continue",
  bots: [
    { name: "bot1", path: "bot1", entry: "src/bot.js", tokenEnv: "TKN1" },
    { name: "bot2", path: "bot2", entry: "src/bot.js", tokenEnv: "TKN2" },
    { name: "bot3", path: "bot3", entry: "src/bot.js", tokenEnv: "TKN3" }
  ]
});
