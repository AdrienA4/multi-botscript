#!/usr/bin/env node
type StarterLanguage = "ts" | "js";
export interface InitOptions {
    dir: string;
    language: StarterLanguage;
}
export declare function initProject(options: InitOptions): Promise<string>;
export {};
//# sourceMappingURL=init.d.ts.map