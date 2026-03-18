import { access } from "node:fs/promises";
import path from "node:path";
export async function fileExists(filepath) {
    try {
        await access(filepath);
        return true;
    }
    catch {
        return false;
    }
}
export function resolveFrom(base, target) {
    return path.isAbsolute(target) ? target : path.resolve(base, target);
}
export function withDotSlash(input) {
    if (input.startsWith(".") || input.startsWith("/")) {
        return input;
    }
    return `./${input}`;
}
//# sourceMappingURL=utils.js.map