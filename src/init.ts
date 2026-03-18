#!/usr/bin/env node
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

type StarterLanguage = "ts" | "js";

export interface InitOptions {
  dir: string;
  language: StarterLanguage;
}

function packageJsonTemplate(language: StarterLanguage): string {
  const isTs = language === "ts";
  const scripts = isTs
    ? `"dev": "multi-dc run",
    "build": "tsc -p tsconfig.json"`
    : `"dev": "multi-dc run"`;

  const devDependencies = isTs
    ? `,
  "devDependencies": {
    "typescript": "^5.7.3"
  }`
    : "";

  return `{
  "name": "my-multi-bots",
  "private": true,
  "type": "module",
  "scripts": {
    ${scripts}
  },
  "dependencies": {
    "discord.js": "^14.19.3",
    "multi-dc": "latest"
  }${devDependencies}
}
`;
}

function tsconfigTemplate(): string {
  return `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "skipLibCheck": true
  },
  "include": [
    "bots/**/*.ts",
    "multi-discord.config.ts"
  ]
}
`;
}

function configTemplate(language: StarterLanguage): string {
  const extension = language === "ts" ? "ts" : "js";
  return `import { defineMultiBotConfig } from "multi-dc";

export default defineMultiBotConfig({
  envFile: ".env",
  botsBasePath: "bots",
  onError: "continue",
  bots: [
    { name: "bot1", path: "bot1", entry: "src/bot.${extension}", tokenEnv: "TKN1" },
    { name: "bot2", path: "bot2", entry: "src/bot.${extension}", tokenEnv: "TKN2" },
    { name: "bot3", path: "bot3", entry: "src/bot.${extension}", tokenEnv: "TKN3" }
  ]
});
`;
}

function botTemplate(): string {
  return `import { Client, GatewayIntentBits } from "discord.js";

export function createBotClient({ name }) {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages]
  });

  client.once("ready", () => {
    console.log(\`[\${name}] logged in as \${client.user?.tag ?? "unknown"}\`);
  });

  return client;
}
`;
}

async function writeProjectFiles(
  targetDir: string,
  language: StarterLanguage,
): Promise<void> {
  try {
    const entries = await readdir(targetDir);
    if (entries.length > 0) {
      throw new Error(
        `Target directory is not empty: ${targetDir}. Use --dir <new-folder> to create a new project.`,
      );
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      await mkdir(targetDir, { recursive: true });
    } else {
      throw error;
    }
  }

  await writeFile(
    path.join(targetDir, "package.json"),
    packageJsonTemplate(language),
    "utf8",
  );
  await writeFile(
    path.join(
      targetDir,
      language === "ts" ? "multi-discord.config.ts" : "multi-discord.config.js",
    ),
    configTemplate(language),
    "utf8",
  );

  if (language === "ts") {
    await writeFile(
      path.join(targetDir, "tsconfig.json"),
      tsconfigTemplate(),
      "utf8",
    );
  }

  const bots = ["bot1", "bot2", "bot3"] as const;
  for (const bot of bots) {
    const botSrcDir = path.join(targetDir, "bots", bot, "src");
    await mkdir(botSrcDir, { recursive: true });
    await writeFile(
      path.join(botSrcDir, `bot.${language}`),
      botTemplate(),
      "utf8",
    );
  }
}

export async function initProject(options: InitOptions): Promise<string> {
  const invocationDir = process.env.INIT_CWD ?? process.cwd();
  const targetDir = path.resolve(invocationDir, options.dir);
  await writeProjectFiles(targetDir, options.language);
  return targetDir;
}
