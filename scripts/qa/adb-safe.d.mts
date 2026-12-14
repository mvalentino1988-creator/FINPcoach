export declare const PKG: string;
export declare const PKG_QA: string;
export declare const PKGS: string[];
export declare const ACTIVITY: string;
export declare const ACTIVITIES: Set<string>;
export declare const ADB: string;
export declare function validateAdbArgs(args: unknown): { ok: true } | { ok: false; reason: string };
export declare function adbSafe(args: string[], opts?: { encoding?: 'utf8' | 'buffer'; timeout?: number; maxBuffer?: number }): string | Buffer;
