import { Client, GatewayIntentBits } from "discord.js";

export function createBotClient({ name }) {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
  });

  client.once("clientReady", () => {
    console.log(`[${name}] logged in as ${client.user?.tag ?? "unknown"}`);
  });

  return client;
}
