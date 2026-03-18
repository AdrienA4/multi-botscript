import { access } from "node:fs/promises";
import path from "node:path";

export async function fileExists(filepath: string): Promise<boolean> {
  try {
    await access(filepath);
    return true;
  } catch {
    return false;
  }
}

export function resolveFrom(base: string, target: string): string {
  return path.isAbsolute(target) ? target : path.resolve(base, target);
}

export function withDotSlash(input: string): string {
  if (input.startsWith(".") || input.startsWith("/")) {
    return input;
  }

  return `./${input}`;
}
