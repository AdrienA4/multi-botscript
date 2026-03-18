import { Client } from "discord.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DEFAULT_BOT_ENTRIES, DEFAULT_CONFIG_FILES } from "./constants.js";
import { fileExists, resolveFrom, withDotSlash } from "./utils.js";
async function resolveEntryFile(projectRoot, configuredEntry) {
    if (configuredEntry) {
        const resolved = resolveFrom(projectRoot, configuredEntry);
        if (!(await fileExists(resolved))) {
            throw new Error(`Configured entry file does not exist: ${resolved}`);
        }
        return resolved;
    }
    for (const candidate of DEFAULT_BOT_ENTRIES) {
        const resolved = path.resolve(projectRoot, candidate);
        if (await fileExists(resolved)) {
            return resolved;
        }
    }
    throw new Error(`Could not find a bot entry in ${projectRoot}. Checked: ${DEFAULT_BOT_ENTRIES.join(", ")}`);
}
async function loadClientFactory(entryFile) {
    const moduleUrl = pathToFileURL(entryFile).href;
    const imported = (await import(moduleUrl));
    const factory = imported.createBotClient ?? imported.default;
    if (typeof factory !== "function") {
        throw new Error(`Bot module "${entryFile}" must export a function named "createBotClient" or a default function.`);
    }
    return factory;
}
function parseEnvLine(line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
        return undefined;
    }
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(trimmed);
    if (!match) {
        return undefined;
    }
    const key = match[1];
    if (!key) {
        return undefined;
    }
    const rawValue = match[2] ?? "";
    const value = rawValue.replace(/^['"]|['"]$/g, "");
    return { key, value: value.replace(/\\n/g, "\n") };
}
async function loadEnvFile(envFilePath) {
    if (!(await fileExists(envFilePath))) {
        throw new Error(`Configured env file does not exist: ${envFilePath}`);
    }
    const envContent = await readFile(envFilePath, "utf8");
    for (const line of envContent.split(/\r?\n/)) {
        const parsed = parseEnvLine(line);
        if (!parsed) {
            continue;
        }
        if (process.env[parsed.key] === undefined) {
            process.env[parsed.key] = parsed.value;
        }
    }
}
async function startBot(project, workspaceRoot, botsBasePath) {
    const botRoot = botsBasePath
        ? resolveFrom(workspaceRoot, botsBasePath)
        : workspaceRoot;
    const projectRoot = resolveFrom(botRoot, project.path);
    const tokenEnv = project.tokenEnv ?? `${project.name.toUpperCase()}_TOKEN`;
    const token = process.env[tokenEnv];
    if (!token) {
        throw new Error(`Missing token env var "${tokenEnv}" for bot "${project.name}".`);
    }
    const entryFile = await resolveEntryFile(projectRoot, project.entry);
    const factory = await loadClientFactory(entryFile);
    const ctx = {
        name: project.name,
        token,
        tokenEnv,
        rootPath: projectRoot,
    };
    const client = await factory(ctx);
    if (!(client instanceof Client)) {
        throw new Error(`Bot "${project.name}" did not return a discord.js Client instance.`);
    }
    await client.login(token);
    return { name: project.name, client };
}
export async function runBots(config, workspaceRoot = process.cwd()) {
    const started = [];
    const failed = [];
    const mode = config.onError ?? "continue";
    for (const project of config.bots) {
        try {
            const running = await startBot(project, workspaceRoot, config.botsBasePath);
            started.push(running);
            process.stdout.write(`[multi-discord.js] started "${project.name}"\n`);
        }
        catch (error) {
            failed.push({ name: project.name, error });
            process.stderr.write(`[multi-discord.js] failed "${project.name}": ${String(error)}\n`);
            if (mode === "stop") {
                break;
            }
        }
    }
    return { started, failed };
}
export async function shutdownBots(bots) {
    await Promise.all(bots.map(async ({ client }) => {
        try {
            await client.destroy();
        }
        catch {
            // Ignore per-client shutdown errors.
        }
    }));
}
export async function runBotsFromConfigFile(configPath) {
    const absoluteConfigPath = path.resolve(process.cwd(), configPath);
    const configModuleUrl = pathToFileURL(absoluteConfigPath).href;
    const imported = (await import(configModuleUrl));
    const config = imported.default;
    if (!config || !Array.isArray(config.bots)) {
        throw new Error(`Config file "${configPath}" must default-export { bots: [...] }`);
    }
    const workspaceRoot = path.dirname(absoluteConfigPath);
    if (config.envFile) {
        const envFilePath = resolveFrom(workspaceRoot, config.envFile);
        await loadEnvFile(envFilePath);
    }
    return runBots(config, workspaceRoot);
}
export async function resolveDefaultConfigPath(cwd = process.cwd()) {
    for (const filename of DEFAULT_CONFIG_FILES) {
        const candidate = path.resolve(cwd, filename);
        if (await fileExists(candidate)) {
            return withDotSlash(path.relative(cwd, candidate));
        }
    }
    return undefined;
}
//# sourceMappingURL=runtime.js.map