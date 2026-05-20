/**
 * Output checker engine. Pure functions; no I/O. Each checker compares
 * a candidate string against the expected string and returns an AC/WA verdict
 * plus a short reason. The Strategy invokes the checker AFTER Judge0 reports
 * runtime success (status=ACCEPTED on its side).
 */

import { exactCheck } from "./exact";
import { tokenCheck } from "./token";
import { tokenSortCheck } from "./token-sort";
import { floatCheck } from "./float";

export type CheckerKind = "exact" | "token" | "token_sort" | "float";

export interface CheckerResult {
    ok: boolean;
    reason?: string;
}

export interface CheckerConfig {
    epsilon?: number;
    caseInsensitive?: boolean;
}

export function runChecker(
    kind: CheckerKind,
    actual: string,
    expected: string,
    cfg: CheckerConfig = {},
): CheckerResult {
    switch (kind) {
        case "exact":      return exactCheck(actual, expected);
        case "token":      return tokenCheck(actual, expected, cfg);
        case "token_sort": return tokenSortCheck(actual, expected, cfg);
        case "float":      return floatCheck(actual, expected, cfg);
        default:           return { ok: false, reason: `unknown checker: ${kind}` };
    }
}
