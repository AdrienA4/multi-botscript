import { runBotsFromConfigFile, shutdownBots } from "./runtime.js";
function parseConfigArg(argv) {
    for (let i = 0; i < argv.length; i++) {
        if ((argv[i] === "--config" || argv[i] === "-c") && argv[i + 1]) {
            return argv[i + 1];
        }
    }
    return undefined;
}
async function main() {
    const configPath = parseConfigArg(process.argv.slice(2));
    if (!configPath) {
        throw new Error("Missing --config <file>");
    }
    const result = await runBotsFromConfigFile(configPath);
    if (result.started.length === 0) {
        process.exit(1);
    }
    const shutdown = async () => {
        process.stdout.write("\n[multi-discord.js] shutting down bots...\n");
        await shutdownBots(result.started);
        process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
    process.stdout.write(`[multi-discord.js] running ${result.started.length} bot(s). Press Ctrl+C to stop.\n`);
}
main().catch((error) => {
    process.stderr.write(`[multi-discord.js] ${String(error)}\n`);
    process.exit(1);
});
//# sourceMappingURL=internal-runner.js.map